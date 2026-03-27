import { Tool, ToolResult } from './types.js';

export class ToolRegistry {
  private tools: Map<string, Tool> = new Map();

  register(tool: Tool): void {
    this.tools.set(tool.name, tool);
    console.log(`[ToolRegistry] 注册工具: ${tool.name}`);
  }

  unregister(name: string): void {
    this.tools.delete(name);
    console.log(`[ToolRegistry] 注销工具: ${name}`);
  }

  get(name: string): Tool | undefined {
    return this.tools.get(name);
  }

  list(): Tool[] {
    return Array.from(this.tools.values());
  }

  getDefinitions(): object[] {
    return this.list().map(tool => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters
      }
    }));
  }

  async execute(name: string, args: any): Promise<ToolResult> {
    const tool = this.get(name);
    if (!tool) {
      return {
        success: false,
        error: `工具不存在: ${name}`
      };
    }

    try {
      console.log(`[ToolRegistry] 执行工具: ${name}, 参数:`, args);
      const result = await tool.execute(args);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      console.error(`[ToolRegistry] 工具执行失败: ${name}`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }
}
