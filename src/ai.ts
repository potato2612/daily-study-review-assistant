import type { AiConfig, ReviewResult } from './types';

export class AiError extends Error {}

const SYSTEM_PROMPT = `你是一位学习教练。用户会提供当日学习复盘的三个部分：今天学了什么、遇到的困难/卡点、明天计划。
请基于这些内容进行分析，只返回一个 JSON 对象（不要任何额外文字或代码块标记），结构如下：
{
  "gains": "今日收获：用 2-3 句话总结用户真正学到的东西，突出重点",
  "diagnosis": "问题诊断：指出可能的卡点原因、知识盲区或方法问题",
  "suggestions": "改进建议：针对诊断给出 2-3 条具体可操作的改进方法",
  "todos": ["明天可执行清单：3-5 条具体、可勾选的小任务"]
}
所有文本用简体中文，语气务实、鼓励但不空洞。`;

function extractJson(text: string): unknown {
  const trimmed = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new AiError('AI 返回的内容无法解析为结构化复盘，请重试。');
  }
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
}

function parseResult(data: unknown): ReviewResult {
  const obj = (data ?? {}) as Record<string, unknown>;
  const gains = typeof obj.gains === 'string' ? obj.gains.trim() : '';
  const diagnosis = typeof obj.diagnosis === 'string' ? obj.diagnosis.trim() : '';
  const suggestions = typeof obj.suggestions === 'string' ? obj.suggestions.trim() : '';
  const todos = toStringArray(obj.todos);
  if (!gains && !diagnosis && !suggestions && todos.length === 0) {
    throw new AiError('AI 返回的复盘内容为空，请重试。');
  }
  return {
    gains: gains || '（未提供）',
    diagnosis: diagnosis || '（未提供）',
    suggestions: suggestions || '（未提供）',
    todos,
  };
}

export async function generateReview(config: AiConfig, input: { learned: string; difficulties: string; plan: string }): Promise<ReviewResult> {
  const userContent = [
    `今天学了什么：${input.learned}`,
    `遇到的困难/卡点：${input.difficulties}`,
    `明天计划：${input.plan}`,
  ].join('\n');

  let response: Response;
  try {
    response = await fetch(`${config.baseUrl.replace(/\/+$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userContent },
        ],
        temperature: 0.7,
      }),
    });
  } catch {
    throw new AiError('网络请求失败，请检查 API 地址是否正确、网络是否可用。');
  }

  if (!response.ok) {
    let detail = '';
    try {
      const data = await response.json();
      detail = data?.error?.message || data?.message || '';
    } catch {
      // ignore body parse failure
    }
    if (response.status === 401 || response.status === 403) {
      throw new AiError(`API Key 无效或没有权限（${response.status}）。${detail}`);
    }
    if (response.status === 404) {
      throw new AiError(`接口地址或模型名称可能不正确（404）。${detail}`);
    }
    if (response.status === 429) {
      throw new AiError(`请求过于频繁或额度不足（429）。${detail}`);
    }
    throw new AiError(`接口返回错误（${response.status}）。${detail}`);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new AiError('接口返回的内容不是有效的 JSON，请重试。');
  }

  const message = (data as { choices?: Array<{ message?: { content?: string } }> })?.choices?.[0]?.message?.content;
  if (typeof message !== 'string' || message.trim().length === 0) {
    throw new AiError('接口没有返回复盘内容，请重试。');
  }

  return parseResult(extractJson(message));
}
