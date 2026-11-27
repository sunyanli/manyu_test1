// ============================================================
// 结构化日志：单行 JSON 输出（含事件名与业务字段，便于 traceId 贯穿排障）；
// description 等大文本输出前截断，防刷屏（系分 6.4.3.2）
// ============================================================

const MAX_TEXT_FIELD_LEN = 200;

export type LogLevel = 'info' | 'warn' | 'error';

function truncateText(value: string): string {
  return value.length <= MAX_TEXT_FIELD_LEN ? value : `${value.slice(0, MAX_TEXT_FIELD_LEN)}...`;
}

function sanitizeFields(fields: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    sanitized[key] = typeof value === 'string' ? truncateText(value) : value;
  }
  return sanitized;
}

function write(level: LogLevel, event: string, fields: Record<string, unknown> = {}): void {
  const line = JSON.stringify({
    level,
    event,
    time: new Date().toISOString(),
    ...sanitizeFields(fields),
  });
  console.log(line);
}

export const logger = {
  info: (event: string, fields?: Record<string, unknown>): void => write('info', event, fields),
  warn: (event: string, fields?: Record<string, unknown>): void => write('warn', event, fields),
  error: (event: string, fields?: Record<string, unknown>): void => write('error', event, fields),
};
