# Node.js Agent 核心框架

一个轻量级的 Agent 框架，支持工具调用、记忆管理和多轮对话。

## 功能特性

- **工具系统**: 可注册、发现和执行工具
- **记忆管理**: 自动维护对话上下文
- **LLM 集成**: 支持 OpenAI GPT 模型
- **循环执行**: ReAct 风格的观察-思考-行动循环
- **类型安全**: TypeScript 编写

## 项目结构

```
agent-core/
├── src/
│   ├── index.ts           # 入口和示例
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

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 设置环境变量

```bash
export OPENAI_API_KEY="your-api-key"
```

### 3. 运行示例

```bash
# 列出当前目录
npx tsx src/index.ts "请列出当前目录的内容"

# 读取文件
npx tsx src/index.ts "读取 package.json 文件"

# 创建文件
npx tsx src/index.ts "创建一个 hello.txt 文件，内容是 Hello World"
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

## 架构说明

```
用户输入
    ↓
Agent.run()
    ↓
┌─────────────────┐
│   循环执行       │
│  1. 调用 LLM    │
│  2. 检查工具调用 │
│  3. 执行工具    │
│  4. 返回结果    │
└─────────────────┘
    ↓
最终回复
```

## 扩展方向

1. **MCP 集成**: 连接外部 MCP 服务器
2. **持久化存储**: 使用数据库保存记忆
3. **多 Agent 协作**: Agent 间通信机制
4. **流式响应**: 支持 SSE 实时输出
5. **可视化界面**: Web UI 交互
