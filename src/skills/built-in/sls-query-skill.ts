import { BaseSkill, SkillDefinition, SkillContext, SkillResult } from '../types.js';

export class SLSQuerySkill extends BaseSkill {
  constructor() {
    const definition: SkillDefinition = {
      config: {
        name: 'sls-query',
        description: '阿里云 SLS 日志查询和分析工具',
        version: '1.0.0',
        author: 'mengjucli'
      },
      parameters: [
        {
          name: 'query',
          type: 'string',
          description: 'SLS 查询语句或自然语言描述',
          required: true
        },
        {
          name: 'timeRange',
          type: 'string',
          description: '时间范围，如 "1h", "1d", "7d"',
          required: false,
          default: '1h'
        }
      ],
      examples: [
        {
          input: '查询 vendorCode 是 intl_tema 的错误日志',
          description: '按 vendorCode 查询错误日志'
        },
        {
          input: '统计过去一小时的订单创建数量',
          description: '统计订单量'
        }
      ],
      systemPrompt: `你是阿里云 SLS 日志查询专家。

你的任务是帮助用户查询和分析 SLS 日志。

支持的查询类型：
1. 错误日志查询 - 查找 level: error 的日志
2. 统计分析 - 按字段统计数量
3. 趋势分析 - 查看日志趋势
4. 字段提取 - 提取特定字段值

查询参数：
- vendorCode: 供应商代码
- methodName: 方法名
- process: 处理阶段
- level: 日志级别 (info/error/warn)
- code: 错误码

请根据用户需求构造合适的 SLS 查询语句。`
    };
    super(definition);
  }

  // 匹配用户意图
  matchIntent(input: string): number {
    const keywords = [
      'sls', '日志', '查询', 'log', 'error', '错误',
      'vendor', 'method', '统计', '分析',
      '查询', '日志', 'logstore'
    ];
    
    const lowerInput = input.toLowerCase();
    let matchCount = 0;
    
    for (const keyword of keywords) {
      if (lowerInput.includes(keyword.toLowerCase())) {
        matchCount++;
      }
    }
    
    // 计算匹配度
    return Math.min(matchCount / 3, 1); // 至少匹配3个关键词才算高相关
  }

  // 执行 SKILL
  async execute(context: SkillContext): Promise<SkillResult> {
    const { userInput } = context;
    
    // 这里模拟 SLS 查询逻辑
    // 实际实现需要调用阿里云 SLS SDK
    
    console.log(`[SLSQuerySkill] 执行查询: ${userInput}`);
    
    // 解析查询参数
    const params = this.parseQuery(userInput);
    
    // 模拟查询结果
    const mockResult = {
      query: params,
      totalCount: 156,
      errorCount: 12,
      errorRate: '7.7%',
      sampleLogs: [
        { time: '2026-03-27 10:00:00', level: 'error', message: 'Connection timeout' },
        { time: '2026-03-27 10:05:00', level: 'info', message: 'Request processed' }
      ]
    };
    
    return {
      success: true,
      data: mockResult,
      metadata: {
        toolsUsed: ['sls-query']
      }
    };
  }

  private parseQuery(input: string): Record<string, any> {
    // 简单的查询解析逻辑
    const params: Record<string, any> = {};
    
    // 提取 vendorCode
    const vendorMatch = input.match(/vendorCode[是:：]?\s*(\w+)/i);
    if (vendorMatch) {
      params.vendorCode = vendorMatch[1];
    }
    
    // 提取 methodName
    const methodMatch = input.match(/methodName[是:：]?\s*(\w+)/i);
    if (methodMatch) {
      params.methodName = methodMatch[1];
    }
    
    // 提取时间范围
    const timeMatch = input.match(/(过去|最近)?\s*(\d+)\s*(小时|天|分钟)/);
    if (timeMatch) {
      params.timeRange = timeMatch[2] + timeMatch[3];
    }
    
    return params;
  }
}
