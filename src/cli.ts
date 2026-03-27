#!/usr/bin/env node
import { Agent } from './agent.js';
import { readFileTool, writeFileTool, listDirectoryTool } from './tools/file-tools.js';
import { execCommandTool } from './tools/exec-tool.js';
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

async function runInteractiveMode(agent: Agent): Promise<void> {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: '\n> '
  });

  console.log('进入交互模式，输入 exit 或 quit 退出\n');
  console.log('提示: 你可以让我列出目录、读取文件、执行命令等\n');
  
  rl.prompt();
  
  rl.on('line', async (input) => {
    const trimmed = input.trim();
    if (!trimmed) {
      rl.prompt();
      return;
    }
    
    if (trimmed === 'exit' || trimmed === 'quit') {
      console.log('再见！');
      rl.close();
      return;
    }
    
    try {
      const result = await agent.run(trimmed);
      console.log('\n' + result);
    } catch (error) {
      console.error('执行失败:', error);
    }
    
    rl.prompt();
  });
}

async function main() {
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
    console.log('='.repeat(50));
    console.log('用户:', userInput);
    console.log('='.repeat(50));
    
    try {
      const result = await agent.run(userInput);
      console.log('\n' + result);
    } catch (error) {
      console.error('执行失败:', error);
    }
  } else {
    // 交互模式
    await runInteractiveMode(agent);
  }
}

main();
