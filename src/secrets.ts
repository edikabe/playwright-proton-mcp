export function extractSecrets(env: NodeJS.ProcessEnv): Record<string, string> {
  const prefix = 'PW_SECRET_';
  const secrets: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    if (!key.startsWith(prefix)) continue;
    if (!value || value.startsWith('pass://')) throw new Error(`Unresolved secret: ${key}`);
    secrets[key.slice(prefix.length)] = value;
    delete env[key];
  }
  return secrets;
}
