import { BaseSkill, SkillContext, SkillResult } from './types.js';

export class SkillRegistry {
  private skills: Map<string, BaseSkill> = new Map();

  register(skill: BaseSkill): void {
    this.skills.set(skill.getName(), skill);
    console.log(`[SkillRegistry] 注册 SKILL: ${skill.getName()}`);
  }

  unregister(name: string): void {
    this.skills.delete(name);
    console.log(`[SkillRegistry] 注销 SKILL: ${name}`);
  }

  get(name: string): BaseSkill | undefined {
    return this.skills.get(name);
  }

  list(): BaseSkill[] {
    return Array.from(this.skills.values());
  }

  // 根据用户输入匹配最合适的 SKILL
  matchSkill(input: string): BaseSkill | null {
    const skills = this.list();
    if (skills.length === 0) return null;

    let bestMatch: BaseSkill | null = null;
    let highestScore = 0;

    for (const skill of skills) {
      const score = skill.matchIntent(input);
      if (score > highestScore && score > 0.5) { // 阈值 0.5
        highestScore = score;
        bestMatch = skill;
      }
    }

    return bestMatch;
  }

  // 执行指定 SKILL
  async executeSkill(
    name: string,
    context: SkillContext
  ): Promise<SkillResult> {
    const skill = this.get(name);
    if (!skill) {
      return {
        success: false,
        error: `SKILL 不存在: ${name}`
      };
    }

    const startTime = Date.now();
    try {
      const result = await skill.execute(context);
      result.metadata = {
        ...result.metadata,
        executionTime: Date.now() - startTime
      };
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        metadata: {
          executionTime: Date.now() - startTime
        }
      };
    }
  }

  // 自动匹配并执行
  async autoExecute(context: SkillContext): Promise<{
    skillName: string | null;
    result: SkillResult;
  }> {
    const skill = this.matchSkill(context.userInput);
    if (!skill) {
      return {
        skillName: null,
        result: {
          success: false,
          error: '没有匹配的 SKILL'
        }
      };
    }

    const result = await this.executeSkill(skill.getName(), context);
    return {
      skillName: skill.getName(),
      result
    };
  }
}
