import { Tool } from '../types.js';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export const execCommandTool: Tool = {
  name: 'exec_command',
  description: '执行系统命令（谨慎使用，有安全风险）',
  parameters: {
    type: 'object',
    properties: {
      command: {
        type: 'string',
        description: '要执行的命令'
      },
      timeout: {
        type: 'number',
        description: '超时时间（毫秒），默认 30000',
        default: 30000
      }
    },
    required: ['command']
  },
  execute: async ({ command, timeout = 30000 }: { command: string; timeout?: number }) => {
    // 安全限制：禁止危险命令
    const dangerousPatterns = [
      /rm\s+-rf\s+\//,
      />\s*\/dev\/null/,
      /curl.*\|.*sh/,
      /wget.*\|.*sh/
    ];
    
    for (const pattern of dangerousPatterns) {
      if (pattern.test(command)) {
        throw new Error('检测到危险命令，已阻止执行');
      }
    }

    console.log(`[ExecTool] 执行命令: ${command}`);
    
    try {
      const { stdout, stderr } = await execAsync(command, { timeout });
      return {
        success: true,
        stdout: stdout.trim(),
        stderr: stderr.trim(),
        command
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        command
      };
    }
  }
};
