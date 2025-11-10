import OpenAI from 'openai';
import { writeFile, mkdir } from 'fs/promises';
import { resolve, dirname } from 'path';
import type {
  VideoGenerationRequest,
  VideoGenerationResponse,
  GeneratorOptions,
} from './types';

export class SoraVideoGenerator {
  private openai: OpenAI;
  private options: GeneratorOptions;

  constructor(apiKey: string, options: GeneratorOptions = {}) {
    this.openai = new OpenAI({ apiKey });
    this.options = {
      maxWaitTime: options.maxWaitTime || 1200000,
      pollInterval: options.pollInterval || 5000,
      outputPath: options.outputPath || './videos',
      verbose: options.verbose || false,
      ...options,
    };
  }

  private log(message: string): void {
    if (this.options.verbose) {
      console.log(message);
    }
  }

  async createVideo(request: VideoGenerationRequest): Promise<VideoGenerationResponse> {
    this.log(`🎬 Submitting video generation request...`);
    this.log(`📝 Prompt: "${request.prompt}"`);
    this.log(`🎥 Model: ${request.model}`);

    try {
      const params: any = {
        model: request.model,
        prompt: request.prompt,
      };

      // Map user-facing parameter names to Sora API parameter names
      // Note: API expects seconds as string ('4', '8', or '12')
      if (request.duration) {
        params.seconds = String(request.duration);
      }

      if (request.resolution) {
        params.size = request.resolution;
      }

      if (request.imageUrl && request.model.includes('i2v')) {
        params.input_reference = request.imageUrl;
      }

      // Check if videos API exists
      if (!(this.openai as any).videos) {
        throw new Error(
          'Videos API not available in your OpenAI SDK version.\n\n' +
          'The Sora API requires:\n' +
          '1. OpenAI SDK v5.0.0+ with Sora support (currently in beta)\n' +
          '2. Access to Sora API (ChatGPT Pro subscription or API invite)\n' +
          '3. A valid API key with Sora permissions\n\n' +
          'To upgrade: bun install openai@latest\n' +
          'Check access: https://platform.openai.com/docs/guides/sora'
        );
      }

      // @ts-ignore - OpenAI videos API types are not yet available
      const video = await this.openai.videos.create(params);

      this.log(`✅ Video ID: ${video.id}`);
      this.log(`📊 Status: ${video.status}`);

      return video as unknown as VideoGenerationResponse;
    } catch (error: any) {
      throw new Error(`Failed to create video: ${error.message}`);
    }
  }

  async checkStatus(videoId: string): Promise<VideoGenerationResponse> {
    try {
      // @ts-ignore - OpenAI videos API types are not yet available
      const video = await this.openai.videos.retrieve(videoId);
      return video as unknown as VideoGenerationResponse;
    } catch (error: any) {
      throw new Error(`Failed to check video status: ${error.message}`);
    }
  }

  async getVideoContent(videoId: string): Promise<ArrayBuffer> {
    try {
      // Use the /content endpoint to download video directly
      const url = `https://api.openai.com/v1/videos/${videoId}/content`;
      
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${this.openai.apiKey}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const buffer = await response.arrayBuffer();
      return buffer;
    } catch (error: any) {
      throw new Error(`Failed to get video content: ${error.message}`);
    }
  }

  async waitForCompletion(
    videoId: string,
    onProgress?: (progress: number, status: string) => void
  ): Promise<VideoGenerationResponse> {
    const startTime = Date.now();
    let checkCount = 0;

    this.log('⏳ Waiting for video generation...');

    while (Date.now() - startTime < this.options.maxWaitTime!) {
      checkCount++;
      const video = await this.checkStatus(videoId);

      const progress = (video as any).progress || 0;

      if (onProgress) {
        onProgress(progress, video.status);
      }

      this.log(
        `⚙️  Check #${checkCount} | Status: ${video.status} | Progress: ${progress}%`
      );

      if (video.status === 'completed' || video.status === 'succeeded') {
        this.log('✨ Video generation completed!');
        
        // Check if URL is available, if not, wait a bit more
        if (!video.url) {
          this.log('⏳ Waiting for video URL to become available...');
          await new Promise((resolve) => setTimeout(resolve, 5000));
          const updatedVideo = await this.checkStatus(videoId);
          if (updatedVideo.url) {
            return updatedVideo;
          }
          // If still no URL after waiting, return anyway and let download handle it
        }
        
        return video;
      }

      if (video.status === 'failed') {
        const error = video.error;
        if (error) {
          throw new Error(`${error.code}: ${error.message}`);
        }
        throw new Error('Video generation failed without error details');
      }

      if (video.status === 'cancelled') {
        throw new Error('Video generation was cancelled');
      }

      await new Promise((resolve) => setTimeout(resolve, this.options.pollInterval));
    }

    throw new Error('Timeout waiting for video generation');
  }

  async downloadVideo(video: VideoGenerationResponse, outputPath: string): Promise<string> {
    this.log('⬇️  Downloading video...');

    if (!video.url) {
      console.error('\n⚠️  Video URL not available in response.');
      console.error('📋 Video ID:', video.id);
      console.error('📊 Status:', video.status);
      console.error('\n💡 The video was generated but the download URL is not available yet.');
      console.error('   This can happen with the Sora API. Try retrieving it later with:');
      console.error(`   bun run src/cli.ts retrieve ${video.id}\n`);
      throw new Error('Video URL not available');
    }

    try {
      await mkdir(dirname(outputPath), { recursive: true });

      const response = await fetch(video.url, {
        headers: {
          Authorization: `Bearer ${this.openai.apiKey}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Download failed: ${response.status} ${response.statusText}`);
      }

      const buffer = await response.arrayBuffer();
      await writeFile(outputPath, Buffer.from(buffer));

      const sizeMB = buffer.byteLength / (1024 * 1024);
      this.log(`✅ Video saved as ${outputPath}`);
      this.log(`📁 File size: ${sizeMB.toFixed(2)} MB`);

      return outputPath;
    } catch (error: any) {
      throw new Error(`Failed to download video: ${error.message}`);
    }
  }

  async generateVideo(
    request: VideoGenerationRequest,
    onProgress?: (progress: number, status: string) => void
  ): Promise<string> {
    try {
      const video = await this.createVideo(request);
      const completed = await this.waitForCompletion(video.id, onProgress);

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      const modelName = request.model.replace('sora-', '');
      const filename = `sora_${modelName}_${timestamp}.mp4`;
      const outputPath = resolve(this.options.outputPath!, filename);

      // Try to download using URL if available, otherwise use content endpoint
      if (completed.url) {
        await this.downloadVideo(completed, outputPath);
      } else {
        // URL not available, use direct content download
        console.log('\n⚠️  URL not available, downloading via content endpoint...');
        const content = await this.getVideoContent(completed.id);
        await mkdir(dirname(outputPath), { recursive: true });
        await writeFile(outputPath, Buffer.from(content));
        
        const sizeMB = content.byteLength / (1024 * 1024);
        console.log(`✅ Video saved as ${outputPath}`);
        console.log(`📁 File size: ${sizeMB.toFixed(2)} MB`);
      }

      return outputPath;
    } catch (error: any) {
      console.error('❌ Error:', error.message);
      throw error;
    }
  }

  async generateBatch(
    requests: VideoGenerationRequest[],
    onProgress?: (index: number, progress: number, status: string) => void
  ): Promise<string[]> {
    const results: string[] = [];

    for (let i = 0; i < requests.length; i++) {
      console.log(`\n🎬 Generating video ${i + 1}/${requests.length}`);
      try {
        const outputPath = await this.generateVideo(requests[i], (progress, status) => {
          if (onProgress) {
            onProgress(i, progress, status);
          }
        });
        results.push(outputPath);
      } catch (error: any) {
        console.error(`❌ Failed to generate video ${i + 1}: ${error.message}`);
        results.push('');
      }
    }

    return results;
  }

  async retrieveAndDownload(videoId: string, outputPath?: string, waitForUrl: boolean = false): Promise<string> {
    console.log(`🔍 Retrieving video ${videoId}...`);
    
    let video = await this.checkStatus(videoId);
    
    console.log(`📊 Status: ${video.status}`);
    
    if (video.status !== 'completed' && video.status !== 'succeeded') {
      throw new Error(`Video is not ready. Current status: ${video.status}`);
    }
    
    // If URL not available, try to get content directly
    if (!video.url) {
      console.log('⚠️  URL not available, trying to get content directly...');
      
      try {
        const content = await this.getVideoContent(videoId);
        
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        const filename = `sora_${videoId}_${timestamp}.mp4`;
        const finalPath = outputPath || resolve(this.options.outputPath!, filename);
        
        await mkdir(dirname(finalPath), { recursive: true });
        await writeFile(finalPath, Buffer.from(content));
        
        const sizeMB = content.byteLength / (1024 * 1024);
        console.log(`✅ Video saved as ${finalPath}`);
        console.log(`📁 File size: ${sizeMB.toFixed(2)} MB`);
        
        return finalPath;
      } catch (contentError: any) {
        console.log(`⚠️  Direct content retrieval failed: ${contentError.message}`);
        
        // If direct content fails and waitForUrl is true, poll for URL
        if (waitForUrl) {
          console.log('⏳ Waiting for video URL to become available...');
          const maxAttempts = 12; // 12 attempts = 2 minutes
          const pollInterval = 10000; // 10 seconds
          
          for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            console.log(`   Attempt ${attempt}/${maxAttempts}...`);
            await new Promise((resolve) => setTimeout(resolve, pollInterval));
            
            video = await this.checkStatus(videoId);
            
            if (video.url) {
              console.log('✅ URL is now available!');
              break;
            }
          }
        }
        
        if (!video.url) {
          throw new Error('Video URL is still not available. The video may need more time to process.');
        }
      }
    }
    
    // If we have URL, use normal download
    if (video.url) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      const filename = `sora_${videoId}_${timestamp}.mp4`;
      const finalPath = outputPath || resolve(this.options.outputPath!, filename);
      
      await this.downloadVideo(video, finalPath);
      
      return finalPath;
    }
    
    throw new Error('Unable to retrieve video content');
  }
}
