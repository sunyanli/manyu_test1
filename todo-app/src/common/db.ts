// ============================================================
// MySQL 数据访问封装：mysql2 连接池 + 参数化 SQL（系分 5.2）
// 全程使用 ? 占位符，杜绝 SQL 注入
// ============================================================

import mysql from 'mysql2/promise';
import { DbConfig } from './config';

export function createDbPool(config: DbConfig): mysql.Pool {
  return mysql.createPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
    connectionLimit: config.connectionLimit,
    connectTimeout: config.connectTimeoutMs,
    waitForConnections: true,
    queueLimit: 0,
    supportBigNumbers: true,
  });
}
