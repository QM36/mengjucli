// SKILL 系统入口

export * from './types.js';
export * from './skill-registry.js';

// 内置 SKILL
export { SLSQuerySkill } from './built-in/sls-query-skill.js';
export { FileManagerSkill } from './built-in/file-manager-skill.js';

// 注册所有内置 SKILL 的辅助函数
import { SkillRegistry } from './skill-registry.js';
import { SLSQuerySkill } from './built-in/sls-query-skill.js';
import { FileManagerSkill } from './built-in/file-manager-skill.js';

export function registerBuiltInSkills(registry: SkillRegistry): void {
  registry.register(new SLSQuerySkill());
  registry.register(new FileManagerSkill());
}
