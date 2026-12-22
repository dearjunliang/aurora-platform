import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';

export const defaultNodeEnvFiles = [
  fileURLToPath(new URL('../.env', import.meta.url)),
  fileURLToPath(new URL('../../../.env', import.meta.url)),
] as const;

export function loadNodeEnvironment(files: readonly string[] = defaultNodeEnvFiles): void {
  for (const file of files) {
    try {
      loadEnvFile(file);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }
}
