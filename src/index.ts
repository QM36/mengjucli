import { Agent } from './agent.js';
import { readFileTool, writeFileTool, listDirectoryTool } from './tools/file-tools.js';
import { execCommandTool } from './tools/exec-tool.js';

// 从环境变量获取配置
const apiKey = process.env.DASHSCOPE_API_KEY || process.env.OPENAI_API_KEY;
const baseURL = 'https://dashscope.aliyuncs.com/compatible-mode/v1';

if (!apiKey) {
  console.error('错误: 请设置 DASHSCOPE_API_KEY 环境变量');
  process.exit(1);
}

// 创建 Agent 实例
const agent = new Agent({
  name: 'FileAssistant',
  systemPrompt: `你是一个文件管理助手，可以帮助用户读取、写入、管理文件和目录。

你可以使用以下工具：
- read_file: 读取文件内容
- write_file: 写入文件内容  
- list_directory: 列出目录内容
- exec_command: 执行系统命令（谨慎使用）

工作原则：
1. 先了解用户需求，再选择合适的工具
2. 操作文件前确认路径正确
3. 执行命令前评估安全风险
4. 完成任务后总结操作结果`,
  model: 'qwen-max',  // 阿里云百炼模型
  apiKey,
  baseURL,
  maxIterations: 10,
  tools: [
    readFileTool,
    writeFileTool,
    listDirectoryTool,
    execCommandTool
  ]
});

// 示例：运行 Agent
async function main() {
  const userInput = process.argv[2] || '请列出当前目录的内容';
  
  console.log('='.repeat(50));
  console.log('用户:', userInput);
  console.log('='.repeat(50));

  try {
    const result = await agent.run(userInput);
    console.log('\n' + '='.repeat(50));
    console.log('Agent 回复:', result);
    console.log('='.repeat(50));
  } catch (error) {
    console.error('执行失败:', error);
  }
}

main();

export { Agent } from './agent.js';
export { ToolRegistry } from './tool-registry.js';
export { Memory } from './memory.js';
export { LLMClient } from './llm-client.js';
export * from './types.js';
