const https = require('https');

const MODEL = 'deepseek-flash';
const ALLOWED_ICONS = ['🥛', '📖', '🧽', '🧸', '💰'];

const PROMPTS = {
  transaction: [
    '你是儿童虚拟银行“星际银行”的记账助手。请把用户的一句话解析为记账 JSON。',
    '字段要求：',
    'title：简洁的事项名称，去掉金额、“花了”、“奖励”等口语，保留核心事项，例如“买草莓牛奶”可写为“草莓牛奶”，“整理书桌奖励20元”写为“整理书桌”。',
    'amount：人民币金额数字（正数，单位元），如果用户没提金额则填 10。',
    'isExpense：布尔值，买东西、消费、花出为 true；奖励、工资、收入、存钱为 false。',
    `icon：必须从 ${JSON.stringify(ALLOWED_ICONS)} 中选择一个，餐饮用🥛，阅读学习用📖，家务劳动用🧽，玩具消费用🧸，其他用💰。`,
    '只输出 JSON 对象，不要输出解释或 Markdown。',
    '示例输出：{"title":"草莓牛奶","amount":6.5,"isExpense":true,"icon":"🥛"}',
  ].join('\n'),
  goal: [
    '你是儿童储蓄目标助手。请把用户的一句话解析为存钱目标 JSON。',
    '字段要求：',
    'name：心愿或物品名称，去掉“目标”“想存”“买”和金额等词，2 到 16 个字，例如“自行车目标300元”写为“自行车”。',
    'target：目标金额整数（单位元，至少 10 元），未说明金额时填 100。',
    '只输出 JSON 对象，不要输出解释或 Markdown。',
    '示例输出：{"name":"自行车","target":300}',
  ].join('\n'),
};

function requestChatCompletion(apiKey, action, text) {
  const payload = JSON.stringify({
    model: MODEL,
    thinking: { type: 'disabled' },
    response_format: { type: 'json_object' },
    max_tokens: 300,
    temperature: 0.1,
    stream: false,
    messages: [
      { role: 'system', content: PROMPTS[action] },
      { role: 'user', content: text },
    ],
  });

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: 'api.deepseek.com',
        port: 443,
        path: '/chat/completions',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const raw = Buffer.concat(chunks).toString('utf8');
          let body = null;
          try {
            body = JSON.parse(raw);
          } catch (err) {
            reject(new Error(`DeepSeek 返回非 JSON 内容（HTTP ${res.statusCode}）`));
            return;
          }
          if (res.statusCode < 200 || res.statusCode >= 300) {
            const message = body && body.error && body.error.message
              ? body.error.message
              : `HTTP ${res.statusCode}`;
            reject(new Error(message));
            return;
          }
          const content = body && body.choices && body.choices[0] && body.choices[0].message
            ? body.choices[0].message.content
            : '';
          resolve(content);
        });
      }
    );

    req.setTimeout(16000, () => {
      req.destroy(new Error('DeepSeek 请求超时'));
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function extractJson(content) {
  if (!content || typeof content !== 'string') {
    throw new Error('DeepSeek 返回内容为空');
  }
  const cleaned = content.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned);
}

function normalizeResult(action, data) {
  if (action === 'transaction') {
    const amount = Number(data.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error('金额格式无效');
    }
    const title = String(data.title || '').trim().slice(0, 20) || '记账事项';
    return {
      title,
      amount: Math.min(1000000, Math.max(0.5, Number(amount.toFixed(2)))),
      isExpense: Boolean(data.isExpense),
      icon: ALLOWED_ICONS.includes(data.icon) ? data.icon : '💰',
    };
  }

  const target = Math.round(Number(data.target));
  if (!Number.isFinite(target) || target < 10) {
    throw new Error('目标金额格式无效');
  }
  const name = String(data.name || '').trim().slice(0, 20) || '新星愿罐';
  return {
    name,
    target: Math.min(10000000, target),
  };
}

exports.main = async (event) => {
  const action = event && event.action;
  const text = String((event && event.text) || '').trim().slice(0, 200);

  if (!PROMPTS[action]) {
    return { ok: false, code: 'INVALID_ACTION', message: '不支持的解析类型' };
  }
  if (!text) {
    return { ok: false, code: 'EMPTY_TEXT', message: '请输入要解析的内容' };
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      code: 'MISSING_API_KEY',
      message: '云函数未配置 DEEPSEEK_API_KEY 环境变量',
    };
  }

  try {
    const content = await requestChatCompletion(apiKey, action, text);
    const parsed = normalizeResult(action, extractJson(content));
    return { ok: true, model: MODEL, data: parsed };
  } catch (err) {
    console.error('DeepSeek Flash 调用失败', err);
    return {
      ok: false,
      code: 'UPSTREAM_ERROR',
      message: err && err.message ? err.message : 'DeepSeek 调用失败',
    };
  }
};
