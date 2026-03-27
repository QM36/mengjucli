import OpenAI from 'openai';
import { Message, ToolCall } from './types.js';

export class LLMClient {
  private client: OpenAI;
  private model: string;

  constructor(apiKey: string, model: string = 'gpt-4o-mini', baseURL?: string) {
    this.client = new OpenAI({ 
      apiKey,
      baseURL 
    });
    this.model = model;
  }

  async chat(
    messages: Message[],
    tools?: object[],
    temperature: number = 0.7
  ): Promise<{
    content: string | null;
    toolCalls: ToolCall[];
  }> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: messages as any,
      tools: tools?.length ? tools as any : undefined,
      temperature,
    });

    const choice = response.choices[0];
    return {
      content: choice.message.content,
      toolCalls: choice.message.tool_calls as ToolCall[] || []
    };
  }

  async complete(prompt: string, temperature: number = 0.7): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: [{ role: 'user', content: prompt }],
      temperature,
    });

    return response.choices[0].message.content || '';
  }
}
