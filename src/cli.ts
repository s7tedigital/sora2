#!/usr/bin/env bun

import { Command } from 'commander';
import { loadConfig, validateConfig } from './config';
import { SoraVideoGenerator } from './generator';
import { runInteractiveMode } from './interactive';
import type { CLIOptions, SoraModel, Resolution, VideoGenerationRequest } from './types';

const program = new Command();

program
  .name('sora')
  .description('Generate videos using OpenAI Sora 2 API')
  .version('2.0.0');

program
  .command('generate')
  .description('Generate a video from a text prompt')
  .argument('<prompt>', 'Text description of the video to generate')
  .option('-m, --model <model>', 'Model to use (sora-2, sora-2-pro, sora-2-i2v, sora-2-pro-i2v)', 'sora-2')
  .option('-s, --seconds <seconds>', 'Video duration in seconds (4, 8, or 12)', '4')
  .option('-r, --resolution <res>', 'Video resolution (720x1280, 1280x720, 1024x1792, 1792x1024)', '1280x720')
  .option('-i, --image <url>', 'Image URL for image-to-video models')
  .option('-o, --output <path>', 'Output directory', './videos')
  .option('-c, --config <path>', 'Config file path')
  .option('-v, --verbose', 'Verbose output')
  .action(async (prompt: string, options: CLIOptions) => {
    try {
      const config = await loadConfig(options.config);
      const errors = validateConfig(config);

      if (errors.length > 0) {
        console.error('❌ Configuration errors:');
        errors.forEach((error) => console.error(`   ${error}`));
        process.exit(1);
      }

      const model = (options.model || config.defaultModel) as SoraModel;
      const seconds = parseInt((options as any).seconds) || config.defaultDuration || 4;
      const resolution = (options.resolution || config.defaultResolution) as Resolution;
      const outputPath = options.output || config.outputDir || './videos';

      // Validate seconds: only 4, 8, or 12 are allowed by Sora API
      if (![4, 8, 12].includes(seconds)) {
        console.error('❌ Duration must be 4, 8, or 12 seconds (API limitation)');
        process.exit(1);
      }

      if (model.includes('i2v') && !options.imageUrl) {
        console.error('❌ Image URL is required for image-to-video models');
        process.exit(1);
      }

      console.log('🚀 Sora 2 Video Generator');
      console.log('='.repeat(50));
      console.log(`📝 Prompt: ${prompt}`);
      console.log(`🎥 Model: ${model}`);
      console.log(`📺 Resolution: ${resolution}`);
      console.log(`⏱️  Duration: ${seconds}s`);
      if (options.imageUrl) {
        console.log(`🖼️  Image: ${options.imageUrl}`);
      }
      console.log('='.repeat(50));

      const generator = new SoraVideoGenerator(config.apiKey!, {
        maxWaitTime: config.maxWaitTime,
        pollInterval: config.pollInterval,
        outputPath,
        verbose: options.verbose,
      });

      const request: VideoGenerationRequest = {
        model,
        prompt,
        duration: seconds,
        resolution,
        imageUrl: options.imageUrl,
      };

      let lastProgress = 0;
      const startTime = Date.now();

      const videoPath = await generator.generateVideo(request, (progress, status) => {
        if (progress !== lastProgress) {
          const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
          process.stdout.write(
            `\r⚙️  Status: ${status.padEnd(15)} | Progress: ${progress}% | Time: ${elapsed}s`
          );
          lastProgress = progress;
        }
      });

      const totalTime = ((Date.now() - startTime) / 1000).toFixed(0);
      console.log(`\n\n🎉 Success! Video generated in ${totalTime}s`);
      console.log(`📁 Saved to: ${videoPath}`);
    } catch (error: any) {
      console.error('\n💥 Failed to generate video:', error.message);
      process.exit(1);
    }
  });

program
  .command('status')
  .description('Check the status of a video generation job')
  .argument('<videoId>', 'Video generation job ID')
  .option('-c, --config <path>', 'Config file path')
  .option('-v, --verbose', 'Show full response object')
  .action(async (videoId: string, options: CLIOptions) => {
    try {
      const config = await loadConfig(options.config);
      const errors = validateConfig(config);

      if (errors.length > 0) {
        console.error('❌ Configuration errors:');
        errors.forEach((error) => console.error(`   ${error}`));
        process.exit(1);
      }

      const generator = new SoraVideoGenerator(config.apiKey!);
      const video = await generator.checkStatus(videoId);

      console.log('📊 Video Status');
      console.log('='.repeat(50));
      console.log(`ID: ${video.id}`);
      console.log(`Status: ${video.status}`);
      console.log(`Model: ${video.model}`);
      console.log(`Prompt: ${video.prompt}`);
      if (video.progress) {
        console.log(`Progress: ${video.progress}%`);
      }
      if (video.url) {
        console.log(`URL: ${video.url}`);
      }
      if (video.error) {
        console.log(`Error: ${video.error.code} - ${video.error.message}`);
      }
      console.log('='.repeat(50));
      
      if (options.verbose) {
        console.log('\n📋 Full Response:');
        console.log(JSON.stringify(video, null, 2));
      }
    } catch (error: any) {
      console.error('💥 Failed to check status:', error.message);
      process.exit(1);
    }
  });

program
  .command('download')
  .description('Download a completed video')
  .argument('<videoId>', 'Video generation job ID')
  .option('-o, --output <path>', 'Output file path')
  .option('-c, --config <path>', 'Config file path')
  .action(async (videoId: string, options: CLIOptions) => {
    try {
      const config = await loadConfig(options.config);
      const errors = validateConfig(config);

      if (errors.length > 0) {
        console.error('❌ Configuration errors:');
        errors.forEach((error) => console.error(`   ${error}`));
        process.exit(1);
      }

      const generator = new SoraVideoGenerator(config.apiKey!);
      const video = await generator.checkStatus(videoId);

      if (video.status !== 'succeeded' && video.status !== 'completed') {
        console.error(`❌ Video is not ready yet. Current status: ${video.status}`);
        process.exit(1);
      }

      const outputPath =
        options.output || `./videos/sora_${videoId}_${Date.now()}.mp4`;

      await generator.downloadVideo(video, outputPath);
      console.log(`✅ Video downloaded successfully to: ${outputPath}`);
    } catch (error: any) {
      console.error('💥 Failed to download video:', error.message);
      process.exit(1);
    }
  });

program
  .command('retrieve')
  .description('Retrieve and download a video by ID')
  .argument('<videoId>', 'Video generation job ID')
  .option('-o, --output <path>', 'Output file path')
  .option('-w, --wait', 'Wait for URL to become available (polls every 10s for up to 2 minutes)')
  .option('-c, --config <path>', 'Config file path')
  .action(async (videoId: string, options: CLIOptions) => {
    try {
      const config = await loadConfig(options.config);
      const errors = validateConfig(config);

      if (errors.length > 0) {
        console.error('❌ Configuration errors:');
        errors.forEach((error) => console.error(`   ${error}`));
        process.exit(1);
      }

      const generator = new SoraVideoGenerator(config.apiKey!, {
        outputPath: config.outputDir || './videos',
      });

      const outputPath = await generator.retrieveAndDownload(videoId, options.output, (options as any).wait);
      console.log(`\n✅ Video downloaded successfully!`);
      console.log(`📁 Saved to: ${outputPath}`);
    } catch (error: any) {
      console.error('\n💥 Failed to retrieve video:', error.message);
      process.exit(1);
    }
  });

program
  .command('models')
  .description('List available Sora 2 models')
  .action(() => {
    console.log('🎥 Available Sora 2 Models');
    console.log('='.repeat(50));
    console.log('sora-2           - Standard text-to-video generation');
    console.log('sora-2-pro       - Advanced text-to-video generation');
    console.log('sora-2-i2v       - Standard image-to-video generation');
    console.log('sora-2-pro-i2v   - Advanced image-to-video generation');
    console.log('='.repeat(50));
  });

program
  .command('interactive')
  .alias('i')
  .description('Launch interactive video generation mode')
  .action(async () => {
    await runInteractiveMode();
  });

program.parse();
