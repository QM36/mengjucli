import { AgentConfig, AgentState, Message, ToolCall } from './types.js';
import { ToolRegistry } from './tool-registry.js';
import { Memory } from './memory.js';
import { LLMClient } from './llm-client.js';
import { SkillRegistry, BaseSkill, registerBuiltInSkills } from './skills/index.js';

export class Agent {
  private config: AgentConfig;
  private toolRegistry: ToolRegistry;
  private skillRegistry: SkillRegistry;
  private memory: Memory;
  private llm: LLMClient;
  private maxIterations: number;
  private currentSkill: BaseSkill | null = null;

  constructor(config: AgentConfig) {
    this.config = config;
    this.toolRegistry = new ToolRegistry();
    this.skillRegistry = new SkillRegistry();
    this.memory = new Memory();
    this.llm = new LLMClient(config.apiKey, config.model, config.baseURL);
    this.maxIterations = config.maxIterations || 10;

    // 注册配置中的工具
    config.tools?.forEach(tool => this.toolRegistry.register(tool));

    // 注册内置 SKILL
    registerBuiltInSkills(this.skillRegistry);

    // 添加系统提示
    this.memory.add({
      role: 'system',
      content: config.systemPrompt
    });
  }

  registerTool(tool: any): void {
    this.toolRegistry.register(tool);
  }

  registerSkill(skill: BaseSkill): void {
    this.skillRegistry.register(skill);
  }

  // 检查是否应该使用 SKILL
  private async trySkillExecution(userInput: string): Promise<{
    used: boolean;
    result?: string;
  }> {
    const matchedSkill = this.skillRegistry.matchSkill(userInput);
    
    if (!matchedSkill) {
      return { used: false };
    }

    console.log(`[Agent] 匹配到 SKILL: ${matchedSkill.getName()}`);
    this.currentSkill = matchedSkill;

    // 执行 SKILL
    const skillResult = await this.skillRegistry.executeSkill(
      matchedSkill.getName(),
      {
        userInput,
        tools: this.toolRegistry.list()
      }
    );

    if (skillResult.success) {
      // 将 SKILL 结果格式化为回复
      const formattedResult = this.formatSkillResult(matchedSkill.getName(), skillResult.data);
      return { used: true, result: formattedResult };
    } else {
      return { used: false };
    }
  }

  private formatSkillResult(skillName: string, data: any): string {
    switch (skillName) {
      case 'sls-query':
        return `SLS 查询结果：\n- 总日志数: ${data.totalCount}\n- 错误数: ${data.errorCount}\n- 错误率: ${data.errorRate}\n\n示例日志：\n${data.sampleLogs.map((log: any) => `  [${log.time}] ${log.level}: ${log.message}`).join('\n')}`;
      
      case 'file-manager':
        return `文件操作：${data.message}\n需要使用的工具: ${data.toolsNeeded.join(', ')}`;
      
      default:
        return JSON.stringify(data, null, 2);
    }
  }

  async run(userInput: string): Promise<string> {
    // 先尝试用 SKILL 处理
    const skillAttempt = await this.trySkillExecution(userInput);
    if (skillAttempt.used && skillAttempt.result) {
      // SKILL 成功处理，直接返回结果
      this.memory.add({ role: 'user', content: userInput });
      this.memory.add({ role: 'assistant', content: skillAttempt.result });
      return skillAttempt.result;
    }

    // SKILL 没有匹配或执行失败，使用常规 LLM + Tools 流程
    return this.runWithTools(userInput);
  }

  private async runWithTools(userInput: string): Promise<string> {
    // 添加用户输入
    this.memory.add({
      role: 'user',
      content: userInput
    });

    let iteration = 0;

    while (iteration < this.maxIterations) {
      iteration++;
      console.log(`\n[Agent] 迭代 ${iteration}/${this.maxIterations}`);

      // 获取工具定义
      const toolDefinitions = this.toolRegistry.getDefinitions();

      // 调用 LLM
      const { content, toolCalls } = await this.llm.chat(
        this.memory.getAll(),
        toolDefinitions
      );

      // 如果有工具调用
      if (toolCalls.length > 0) {
        // 添加助手消息（包含工具调用）
        this.memory.add({
          role: 'assistant',
          content: content || '',
          tool_calls: toolCalls
        });

        // 执行工具
        for (const toolCall of toolCalls) {
          const { name, arguments: argsStr } = toolCall.function;
          const args = JSON.parse(argsStr);
          
          const result = await this.toolRegistry.execute(name, args);
          
          // 添加工具结果
          this.memory.add({
            role: 'tool',
            content: result.success 
              ? JSON.stringify(result.data)
              : `错误: ${result.error}`,
            tool_call_id: toolCall.id
          });
        }
      } else {
        // 没有工具调用，直接返回结果
        this.memory.add({
          role: 'assistant',
          content: content || ''
        });
        return content || '';
      }
    }

    return '达到最大迭代次数，任务未完成';
  }

  getHistory(): Message[] {
    return this.memory.getAll();
  }

  clear(): void {
    this.memory.clear();
    this.memory.add({
      role: 'system',
      content: this.config.systemPrompt
    });
  }
}
