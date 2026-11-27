// ============================================================
// 应用启动入口：加载配置 → 组装应用 → 监听端口 → 优雅停机（关闭连接池）
// ============================================================

import { loadConfig } from './common/config';
import { parseTodoCreateToggleConfig } from './common/feature-toggle';
import { logger } from './common/logger';
import { createApp } from './app';

function main(): void {
  const config = loadConfig();
  const toggleConfig = parseTodoCreateToggleConfig(
    process.env.TODO_CREATE_ENABLED,
    process.env.TODO_GRAYSCALE_TAIL_DIGITS,
  );
  const { app, pool } = createApp(config, toggleConfig);

  const server = app.listen(config.port, () => {
    logger.info('app.start', { port: config.port, featureEnabled: toggleConfig.enabled });
  });

  const shutdown = (signal: string): void => {
    logger.info('app.stop', { signal });
    server.close(() => {
      pool
        .end()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main();
