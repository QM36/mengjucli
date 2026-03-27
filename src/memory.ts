import { Message } from './types.js';

export class Memory {
  private messages: Message[] = [];
  private maxTokens: number;

  constructor(maxTokens: number = 4000) {
    this.maxTokens = maxTokens;
  }

  add(message: Message): void {
    this.messages.push(message);
    this.trim();
  }

  getAll(): Message[] {
    return [...this.messages];
  }

  getRecent(count: number): Message[] {
    return this.messages.slice(-count);
  }

  clear(): void {
    this.messages = [];
  }

  private trim(): void {
    // 简单的 Token 估算：每个字符约 0.25 token
    const estimateTokens = (text: string) => Math.ceil(text.length * 0.25);
    
    let totalTokens = this.messages.reduce(
      (sum, msg) => sum + estimateTokens(msg.content),
      0
    );

    // 保留系统消息，移除最早的用户/助手消息
    while (totalTokens > this.maxTokens && this.messages.length > 1) {
      const firstNonSystem = this.messages.findIndex(
        msg => msg.role !== 'system'
      );
      if (firstNonSystem === -1) break;
      
      const removed = this.messages.splice(firstNonSystem, 1)[0];
      totalTokens -= estimateTokens(removed.content);
    }
  }

  toJSON(): string {
    return JSON.stringify(this.messages);
  }
}
