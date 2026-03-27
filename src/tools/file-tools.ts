import { Tool } from '../types.js';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'fs';
import { resolve, dirname } from 'path';

export const readFileTool: Tool = {
  name: 'read_file',
  description: '读取文件内容',
  parameters: {
    type: 'object',
    properties: {
      path: {
        type: 'string',
        description: '文件路径'
      }
    },
    required: ['path']
  },
  execute: async ({ path }: { path: string }) => {
    const fullPath = resolve(path);
    if (!existsSync(fullPath)) {
      throw new Error(`文件不存在: ${fullPath}`);
    }
    const content = readFileSync(fullPath, 'utf-8');
    return { content, path: fullPath };
  }
};

export const writeFileTool: Tool = {
  name: 'write_file',
  description: '写入文件内容',
  parameters: {
    type: 'object',
    properties: {
      path: {
        type: 'string',
        description: '文件路径'
      },
      content: {
        type: 'string',
        description: '文件内容'
      }
    },
    required: ['path', 'content']
  },
  execute: async ({ path, content }: { path: string; content: string }) => {
    const fullPath = resolve(path);
    writeFileSync(fullPath, content, 'utf-8');
    return { success: true, path: fullPath, bytes: content.length };
  }
};

export const listDirectoryTool: Tool = {
  name: 'list_directory',
  description: '列出目录内容',
  parameters: {
    type: 'object',
    properties: {
      path: {
        type: 'string',
        description: '目录路径'
      }
    },
    required: ['path']
  },
  execute: async ({ path }: { path: string }) => {
    const fullPath = resolve(path);
    if (!existsSync(fullPath)) {
      throw new Error(`目录不存在: ${fullPath}`);
    }
    const entries = readdirSync(fullPath, { withFileTypes: true });
    return {
      path: fullPath,
      entries: entries.map(e => ({
        name: e.name,
        isDirectory: e.isDirectory(),
        isFile: e.isFile()
      }))
    };
  }
};
