# MengjuCLI

一个命令行 AI 助手，基于轻量级 Agent 框架，支持工具调用、记忆管理和多轮对话。

## 功能特性

- **交互式对话**: 支持交互模式和单次执行模式
- **工具系统**: 可注册、发现和执行工具
- **记忆管理**: 自动维护对话上下文
- **LLM 集成**: 支持阿里云 DashScope API
- **类型安全**: TypeScript 编写

## 快速开始

### 1. 安装

```bash
npm install
npm run build
```

### 2. 首次配置

首次运行时会提示配置 API 信息，配置将保存在 `~/.mengjucli/config.json`：

```bash
npm link
mengjucli
```

npm link做的事情：
1. 在全局 npm 目录创建软链接
/usr/local/lib/node_modules/mengjucli → 当前目录

2. 在系统 PATH 创建可执行文件
/usr/local/bin/mengjucli → dist/cli.js

3. package.json 的 bin 字段告诉 npm
```
"bin": {
  "mengjucli": "./dist/cli.js"
}
```

按提示输入：
- `DASHSCOPE_API_KEY`: 阿里云 DashScope API Key（格式如 `sk-xxx`）
- `模型名称`: 默认 `qwen-max`，也可选择其他模型

配置文件示例（`~/.mengjucli/config.json`）：

```json
{
  "apiKey": "sk-your-api-key",
  "model": "qwen-max",
  "baseURL": "https://dashscope.aliyuncs.com/compatible-mode/v1"
}
```

### 3. 使用方法

**交互模式**（无参数）：

```bash
mengjucli

> "请列出当前目录的内容"
```

**单次执行模式**（带参数）：

```bash
# 列出当前目录
npx mengjucli "请列出当前目录的内容"

# 读取文件
npx mengjucli "读取 package.json 文件"

# 创建文件
npx mengjucli "创建一个 hello.txt 文件，内容是 Hello World"
```

## 可用工具

- `read_file`: 读取文件内容
- `write_file`: 写入文件内容
- `list_directory`: 列出目录内容
- `exec_command`: 执行系统命令（谨慎使用，会提示确认）

## 项目结构

```
mengjucli/
├── src/
│   ├── cli.ts             # CLI 入口
│   ├── agent.ts           # Agent 核心类
│   ├── types.ts           # 类型定义
│   ├── tool-registry.ts   # 工具注册表
│   ├── memory.ts          # 记忆管理
│   ├── llm-client.ts      # LLM 客户端
│   └── tools/             # 内置工具
│       ├── file-tools.ts  # 文件操作工具
│       └── exec-tool.ts   # 命令执行工具
├── package.json
└── tsconfig.json
```

## 创建自定义工具

```typescript
import { Tool } from './types.js';

const myTool: Tool = {
  name: 'my_tool',
  description: '工具描述',
  parameters: {
    type: 'object',
    properties: {
      param1: { type: 'string', description: '参数说明' }
    },
    required: ['param1']
  },
  execute: async ({ param1 }) => {
    // 实现逻辑
    return { result: 'success' };
  }
};

// 注册工具
agent.registerTool(myTool);
```
