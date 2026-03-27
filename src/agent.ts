import { AgentConfig, AgentState, Message, ToolCall } from './types.js';
import { ToolRegistry } from './tool-registry.js';
import { Memory } from './memory.js';
import { LLMClient } from './llm-client.js';

export class Agent {
  private config: AgentConfig;
  private toolRegistry: ToolRegistry;
  private memory: Memory;
  private llm: LLMClient;
  private maxIterations: number;

  constructor(config: AgentConfig) {
    this.config = config;
    this.toolRegistry = new ToolRegistry();
    this.memory = new Memory();
    this.llm = new LLMClient(config.apiKey, config.model, config.baseURL);
    this.maxIterations = config.maxIterations || 10;

    // 注册配置中的工具
    config.tools?.forEach(tool => this.toolRegistry.register(tool));

    // 添加系统提示
    this.memory.add({
      role: 'system',
      content: config.systemPrompt
    });
  }

  registerTool(tool: any): void {
    this.toolRegistry.register(tool);
  }

  async run(userInput: string): Promise<string> {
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
