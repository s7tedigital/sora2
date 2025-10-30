export type SoraModel =
  | 'sora-2'
  | 'sora-2-pro'
  | 'sora-2-i2v'
  | 'sora-2-pro-i2v';

export type Resolution =
  | '720x1280'
  | '1280x720'
  | '1024x1792'
  | '1792x1024';

export type VideoStatus =
  | 'pending'
  | 'preprocessing'
  | 'running'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'cancelled';

export interface VideoGenerationRequest {
  model: SoraModel;
  prompt: string;
  duration?: number;
  resolution?: Resolution;
  imageUrl?: string;
}

export interface VideoGenerationResponse {
  id: string;
  status: VideoStatus;
  model: SoraModel;
  prompt: string;
  url?: string;
  error?: {
    code: string;
    message: string;
  };
  progress?: number;
  createdAt?: string;
  completedAt?: string;
}

export interface GeneratorOptions {
  apiKey?: string;
  maxWaitTime?: number;
  pollInterval?: number;
  outputPath?: string;
  verbose?: boolean;
}

export interface CLIOptions {
  prompt?: string;
  model?: SoraModel;
  duration?: number;
  resolution?: Resolution;
  imageUrl?: string;
  output?: string;
  interactive?: boolean;
  config?: string;
  verbose?: boolean;
}

export interface SoraConfig {
  apiKey?: string;
  defaultModel?: SoraModel;
  defaultResolution?: Resolution;
  defaultDuration?: number;
  outputDir?: string;
  maxWaitTime?: number;
  pollInterval?: number;
}
