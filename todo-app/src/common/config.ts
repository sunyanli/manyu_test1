// ============================================================
// 应用配置：从环境变量读取，提供安全默认值
// ============================================================

export interface DbConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  connectionLimit: number;
  /** 连接获取超时上限（ms），避免请求堆积拖垮进程（系分 6.1） */
  connectTimeoutMs: number;
}

export interface AppConfig {
  port: number;
  db: DbConfig;
}

function readNumber(env: NodeJS.ProcessEnv, key: string, defaultValue: number): number {
  const raw = env[key];
  if (raw === undefined || raw.trim() === '') {
    return defaultValue;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : defaultValue;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return {
    port: readNumber(env, 'TODO_APP_PORT', 3000),
    db: {
      host: env.TODO_DB_HOST ?? '127.0.0.1',
      port: readNumber(env, 'TODO_DB_PORT', 3306),
      user: env.TODO_DB_USER ?? 'root',
      password: env.TODO_DB_PASSWORD ?? '',
      database: env.TODO_DB_NAME ?? 'todo_app',
      connectionLimit: readNumber(env, 'TODO_DB_CONNECTION_LIMIT', 10),
      connectTimeoutMs: readNumber(env, 'TODO_DB_CONNECT_TIMEOUT_MS', 5000),
    },
  };
}
