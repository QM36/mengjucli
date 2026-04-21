import { BaseSkill, SkillDefinition, SkillContext, SkillResult } from '../types.js';

export class FileManagerSkill extends BaseSkill {
  constructor() {
    const definition: SkillDefinition = {
      config: {
        name: 'file-manager',
        description: '文件和目录管理工具',
        version: '1.0.0',
        author: 'mengjucli'
      },
      parameters: [
        {
          name: 'action',
          type: 'string',
          description: '操作类型: read/write/list/search',
          required: true
        },
        {
          name: 'path',
          type: 'string',
          description: '文件或目录路径',
          required: true
        }
      ],
      examples: [
        {
          input: '读取 package.json 文件',
          description: '读取指定文件内容'
        },
        {
          input: '列出当前目录的所有文件',
          description: '列出目录内容'
        },
        {
          input: '搜索包含 "config" 的文件',
          description: '搜索文件'
        }
      ],
      systemPrompt: `你是文件管理专家。

你可以帮助用户：
1. 读取文件内容 - 使用 read_file 工具
2. 写入文件 - 使用 write_file 工具
3. 列出目录 - 使用 list_directory 工具
4. 搜索文件 - 使用 search_files 工具

操作前请确认路径正确，避免误操作重要文件。`
    };
    super(definition);
  }

  matchIntent(input: string): number {
    const keywords = [
      '文件', '目录', '读取', '写入', '列出', '搜索',
      'file', 'directory', 'read', 'write', 'list', 'search',
      '查看', '打开', '保存', '创建', '删除'
    ];
    
    const lowerInput = input.toLowerCase();
    let matchCount = 0;
    
    for (const keyword of keywords) {
      if (lowerInput.includes(keyword.toLowerCase())) {
        matchCount++;
      }
    }
    
    return Math.min(matchCount / 2, 1);
  }

  async execute(context: SkillContext): Promise<SkillResult> {
    const { userInput, tools } = context;
    
    console.log(`[FileManagerSkill] 执行: ${userInput}`);
    
    // 判断操作类型
    const action = this.detectAction(userInput);
    
    return {
      success: true,
      data: {
        action,
        message: `检测到 ${action} 操作，需要调用对应工具`,
        toolsNeeded: this.getToolsForAction(action)
      },
      metadata: {
        toolsUsed: []
      }
    };
  }

  private detectAction(input: string): string {
    if (/读取|查看|打开|read|cat|open/.test(input)) return 'read';
    if (/写入|保存|创建|write|save|create/.test(input)) return 'write';
    if (/列出|显示|list|ls|dir/.test(input)) return 'list';
    if (/搜索|查找|search|find|grep/.test(input)) return 'search';
    return 'unknown';
  }

  private getToolsForAction(action: string): string[] {
    const toolMap: Record<string, string[]> = {
      read: ['read_file'],
      write: ['write_file'],
      list: ['list_directory'],
      search: ['search_files']
    };
    return toolMap[action] || [];
  }
}
