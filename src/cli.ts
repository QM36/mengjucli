#!/usr/bin/env node
import { Agent } from './agent.js';
import { readFileTool, writeFileTool, listDirectoryTool } from './tools/file-tools.js';
import { execCommandTool } from './tools/exec-tool.js';
import { SkillRegistry } from './skills/index.js';
import { createInterface } from 'readline';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';

const CONFIG_DIR = join(homedir(), '.mengjucli');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

interface Config {
  apiKey: string;
  model: string;
  baseURL: string;
}

function loadConfig(): Config | null {
  if (!existsSync(CONFIG_FILE)) return null;
  try {
    const content = readFileSync(CONFIG_FILE, 'utf-8');
    return JSON.parse(content);
  } catch {
    return null;
  }
}

function saveConfig(config: Config): void {
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
  console.log('配置已保存到:', CONFIG_FILE);
}

async function promptInput(question: string): Promise<string> {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function setupConfig(): Promise<Config> {
  console.log('首次使用，请配置 API 信息:\n');
  
  const apiKey = await promptInput('请输入 DASHSCOPE_API_KEY (sk-xxx): ');
  if (!apiKey) {
    console.error('错误: API Key 不能为空');
    process.exit(1);
  }
  
  const model = await promptInput('请输入模型名称 (默认: qwen-max): ') || 'qwen-max';
  const baseURL = 'https://dashscope.aliyuncs.com/compatible-mode/v1';
  
  const config: Config = { apiKey, model, baseURL };
  saveConfig(config);
  
  console.log('\n配置完成！下次直接运行 mengjucli 即可\n');
  return config;
}

// 颜色配置
const colors = {
  user: '\x1b[36m',      // 青色 - 用户
  agent: '\x1b[32m',     // 绿色 - Agent
  thinking: '\x1b[33m',  // 黄色 - 思考中
  error: '\x1b[31m',     // 红色 - 错误
  skill: '\x1b[35m',     // 紫色 - SKILL
  reset: '\x1b[0m',      // 重置
  dim: '\x1b[2m',        // 暗淡
  bold: '\x1b[1m'        // 加粗
};

// 显示可用的 SKILL 列表
function showSkills(agent: Agent): void {
  // 通过反射获取 skillRegistry（实际项目中应该提供公共方法）
  console.log(`\n${colors.skill}${colors.bold}📚 可用 SKILL:${colors.reset}`);
  console.log(`${colors.skill}  • sls-query${colors.reset} - SLS 日志查询`);
  console.log(`${colors.skill}  • file-manager${colors.reset} - 文件管理\n`);
}

async function runInteractiveMode(agent: Agent): Promise<void> {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: `${colors.user}${colors.bold}👤 你 >${colors.reset} `
  });

  console.log(`${colors.dim}═══════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.agent}🤖 MengjuCLI 已就绪${colors.reset}`);
  console.log(`${colors.dim}输入 exit 或 quit 退出，输入 /skills 查看可用 SKILL${colors.reset}\n`);
  
  showSkills(agent);
  
  rl.prompt();
  
  rl.on('line', async (input) => {
    const trimmed = input.trim();
    if (!trimmed) {
      rl.prompt();
      return;
    }
    
    // 特殊命令
    if (trimmed === 'exit' || trimmed === 'quit') {
      console.log(`\n${colors.agent}👋 再见！${colors.reset}`);
      rl.close();
      return;
    }
    
    if (trimmed === '/skills' || trimmed === '/s') {
      showSkills(agent);
      rl.prompt();
      return;
    }
    
    // 显示用户输入（已经在 prompt 中显示，这里可以省略或简化）
    console.log(`${colors.dim}───────────────────────────────────────────────────${colors.reset}`);
    
    try {
      // 显示思考状态
      process.stdout.write(`${colors.thinking}⏳ Agent 思考中...${colors.reset}`);
      
      const startTime = Date.now();
      const result = await agent.run(trimmed);
      const duration = Date.now() - startTime;
      
      // 清除思考状态
      process.stdout.write('\r' + ' '.repeat(30) + '\r');
      
      // 显示 Agent 回复
      console.log(`${colors.agent}${colors.bold}🤖 Agent >${colors.reset} ${colors.agent}${result}${colors.reset}`);
      console.log(`${colors.dim}   (${duration}ms)${colors.reset}\n`);
    } catch (error) {
      // 清除思考状态
      process.stdout.write('\r' + ' '.repeat(30) + '\r');
      
      console.log(`${colors.error}❌ 执行失败: ${error}${colors.reset}\n`);
    }
    
    rl.prompt();
  });
}

async function main() {
  // 显示欢迎信息
  console.log(`${colors.dim}═══════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.agent}${colors.bold}  🤖 MengjuCLI - AI 命令行助手${colors.reset}`);
  console.log(`${colors.dim}═══════════════════════════════════════════════════${colors.reset}\n`);
  
  // 加载或创建配置
  let config = loadConfig();
  if (!config) {
    config = await setupConfig();
  }
  
  // 创建 Agent
  const agent = new Agent({
    name: 'MengjuCLI',
    systemPrompt: `你是一个命令行助手，可以帮助用户管理文件、执行命令、回答问题。

你可以使用以下工具：
- read_file: 读取文件内容
- write_file: 写入文件内容  
- list_directory: 列出目录内容
- exec_command: 执行系统命令（谨慎使用，会提示确认）

工作原则：
1. 先了解用户需求，再选择合适的工具
2. 操作文件前确认路径正确
3. 执行命令前评估安全风险
4. 完成任务后给出简洁的总结`,
    model: config.model,
    apiKey: config.apiKey,
    baseURL: config.baseURL,
    maxIterations: 10,
    tools: [
      readFileTool,
      writeFileTool,
      listDirectoryTool,
      execCommandTool
    ]
  });
  
  // 检查是否有命令行参数
  const userInput = process.argv[2];
  
  if (userInput) {
    // 单次执行模式
    console.log(`${colors.user}${colors.bold}👤 用户:${colors.reset} ${userInput}`);
    console.log(`${colors.dim}───────────────────────────────────────────────────${colors.reset}`);
    
    try {
      process.stdout.write(`${colors.thinking}🤔 Agent 思考中...${colors.reset}`);
      const result = await agent.run(userInput);
      process.stdout.write('\r' + ' '.repeat(30) + '\r');
      
      console.log(`${colors.agent}${colors.bold}🤖 Agent:${colors.reset} ${colors.agent}${result}${colors.reset}`);
    } catch (error) {
      process.stdout.write('\r' + ' '.repeat(30) + '\r');
      console.error(`${colors.error}❌ 执行失败: ${error}${colors.reset}`);
    }
  } else {
    // 交互模式
    await runInteractiveMode(agent);
  }
}

main();
