const URL_EXAMPLE = 'mysql://USER:PASSWORD@HOST:3306/DATABASE';

export function requireNodeDbUrl(value: string | undefined): string {
  const candidate = value?.trim();
  if (!candidate) {
    throw new Error(`MySQL 模式需要设置 NODE_DB_URL，例如 ${URL_EXAMPLE}`);
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error(`NODE_DB_URL 格式不合法，需使用标准连接串：${URL_EXAMPLE}`);
  }

  if (parsed.protocol !== 'mysql:') {
    throw new Error(
      `NODE_DB_URL 必须以 mysql:// 开头，不要使用 jdbc:mysql:// 或其他协议。示例：${URL_EXAMPLE}`,
    );
  }
  if (!parsed.hostname) {
    throw new Error('NODE_DB_URL 缺少数据库主机名');
  }
  if (!parsed.username) {
    throw new Error('NODE_DB_URL 缺少数据库用户名；不要在连接串外依赖操作系统默认用户');
  }
  const database = parsed.pathname.replace(/^\/+/, '').replace(/\/+$/, '');
  if (!database) {
    throw new Error(`NODE_DB_URL 缺少数据库名，示例：${URL_EXAMPLE}`);
  }
  return candidate;
}
