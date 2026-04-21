// SKILL 类型定义

export interface SkillConfig {
  name: string;
  description: string;
  version?: string;
  author?: string;
}

export interface SkillParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  description: string;
  required?: boolean;
  default?: any;
}

export interface SkillExample {
  input: string;
  output?: string;
  description?: string;
}

export interface SkillDefinition {
  config: SkillConfig;
  parameters?: SkillParameter[];
  examples?: SkillExample[];
  systemPrompt?: string;
}

export interface SkillContext {
  userInput: string;
  parameters?: Record<string, any>;
  tools?: any[];
}

export interface SkillResult {
  success: boolean;
  data?: any;
  error?: string;
  metadata?: {
    executionTime?: number;
    toolsUsed?: string[];
  };
}

export abstract class BaseSkill {
  protected definition: SkillDefinition;

  constructor(definition: SkillDefinition) {
    this.definition = definition;
  }

  getName(): string {
    return this.definition.config.name;
  }

  getDescription(): string {
    return this.definition.config.description;
  }

  getDefinition(): SkillDefinition {
    return this.definition;
  }

  getSystemPrompt(): string {
    return this.definition.systemPrompt || '';
  }

  // 子类必须实现的核心方法
  abstract matchIntent(input: string): number; // 返回匹配度 0-1
  abstract execute(context: SkillContext): Promise<SkillResult>;
}
