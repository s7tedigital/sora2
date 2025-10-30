import { readFile } from 'fs/promises';
import { resolve } from 'path';
import type { SoraConfig } from './types';

const DEFAULT_CONFIG: SoraConfig = {
  defaultModel: 'sora-2',
  defaultResolution: '1280x720',
  defaultDuration: 4,
  outputDir: './videos',
  maxWaitTime: 600000,
  pollInterval: 5000,
};

export async function loadConfig(configPath?: string): Promise<SoraConfig> {
  const config = { ...DEFAULT_CONFIG };

  if (configPath) {
    try {
      const fullPath = resolve(process.cwd(), configPath);
      const fileContent = await readFile(fullPath, 'utf-8');
      const userConfig = JSON.parse(fileContent);
      Object.assign(config, userConfig);
    } catch (error) {
      console.warn(`Warning: Could not load config from ${configPath}`);
    }
  } else {
    const possiblePaths = [
      '.sorarc.json',
      '.sorarc',
      'sora.config.json',
    ];

    for (const path of possiblePaths) {
      try {
        const fullPath = resolve(process.cwd(), path);
        const fileContent = await readFile(fullPath, 'utf-8');
        const userConfig = JSON.parse(fileContent);
        Object.assign(config, userConfig);
        break;
      } catch {
        continue;
      }
    }
  }

  if (process.env.OPENAI_API_KEY && !config.apiKey) {
    config.apiKey = process.env.OPENAI_API_KEY;
  }

  return config;
}

export function validateConfig(config: SoraConfig): string[] {
  const errors: string[] = [];

  if (!config.apiKey) {
    errors.push('API key is required. Set OPENAI_API_KEY or provide in config file.');
  }

  if (config.defaultDuration && (config.defaultDuration < 4 || config.defaultDuration > 90)) {
    errors.push('Duration must be between 4 and 90 seconds.');
  }

  return errors;
}
