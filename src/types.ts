// Agent 核心类型定义

export interface Tool {
  name: string;
  description: string;
  parameters: object;
  execute: (args: any) => Promise<any>;
}

export interface Message {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface AgentConfig {
  name: string;
  systemPrompt: string;
  model: string;
  apiKey: string;
  baseURL?: string;  // 自定义 API 地址（如 Moonshot、SiliconFlow）
  maxIterations?: number;
  tools?: Tool[];
}

export interface AgentState {
  messages: Message[];
  iteration: number;
  isComplete: boolean;
}

export interface ToolResult {
  success: boolean;
  data?: any;
  error?: string;
}
