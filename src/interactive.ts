import { select, input, confirm, editor } from '@inquirer/prompts';
import { loadConfig, validateConfig } from './config';
import { SoraVideoGenerator } from './generator';
import { PRESETS, getAllCategories, getPresetsByCategory, type PromptPreset } from './presets';
import type { SoraModel, Resolution, VideoGenerationRequest } from './types';

function printBanner() {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║     🎬  SORA 2 VIDEO GENERATOR - INTERACTIVE MODE  🎬     ║
║                                                           ║
║         AI-Powered Video Creation with OpenAI Sora        ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
}

function printSummary(
  prompt: string,
  model: SoraModel,
  seconds: number,
  resolution: Resolution
) {
  console.log('\n' + '='.repeat(60));
  console.log('📋 GENERATION SUMMARY');
  console.log('='.repeat(60));
  console.log(`📝 Prompt: ${prompt.substring(0, 100)}${prompt.length > 100 ? '...' : ''}`);
  console.log(`🎥 Model: ${model}`);
  console.log(`⏱️  Duration: ${seconds} seconds`);
  console.log(`📺 Resolution: ${resolution}`);
  console.log('='.repeat(60) + '\n');
}

export async function runInteractiveMode() {
  try {
    printBanner();

    // Load configuration
    const config = await loadConfig();
    const errors = validateConfig(config);

    if (errors.length > 0) {
      console.error('❌ Configuration errors:');
      errors.forEach((error) => console.error(`   ${error}`));
      process.exit(1);
    }

    // Step 1: Choose between preset or custom
    const mode = await select({
      message: 'How would you like to create your video?',
      choices: [
        {
          name: '🎨 Browse Preset Prompts',
          value: 'preset',
          description: 'Choose from professionally crafted prompt templates',
        },
        {
          name: '✏️  Write Custom Prompt',
          value: 'custom',
          description: 'Create your own prompt from scratch',
        },
      ],
    });

    let selectedPreset: PromptPreset | undefined;
    let finalPrompt: string;
    let suggestedModel: SoraModel = 'sora-2';
    let suggestedSeconds: 4 | 8 | 12 = 4;
    let suggestedResolution: Resolution = '1280x720';

    if (mode === 'preset') {
      // Step 2a: Browse presets by category
      const category = await select({
        message: 'Choose a category:',
        choices: getAllCategories().map((cat) => ({
          name: `${getCategoryEmoji(cat)} ${cat}`,
          value: cat,
        })),
      });

      const presetsInCategory = getPresetsByCategory(category);

      const presetId = await select({
        message: 'Select a preset:',
        choices: presetsInCategory.map((preset) => ({
          name: preset.name,
          value: preset.id,
          description: preset.description,
        })),
      });

      selectedPreset = PRESETS.find((p) => p.id === presetId);

      if (!selectedPreset) {
        throw new Error('Preset not found');
      }

      console.log(`\n📄 Preset Prompt:\n"${selectedPreset.prompt}"\n`);

      // Option to edit the preset
      const shouldEdit = await confirm({
        message: 'Would you like to edit this prompt?',
        default: false,
      });

      if (shouldEdit) {
        finalPrompt = await editor({
          message: 'Edit the prompt:',
          default: selectedPreset.prompt,
        });
      } else {
        finalPrompt = selectedPreset.prompt;
      }

      suggestedModel = selectedPreset.suggestedModel;
      suggestedSeconds = selectedPreset.suggestedSeconds;
      suggestedResolution = selectedPreset.suggestedResolution;

    } else {
      // Step 2b: Custom prompt
      finalPrompt = await input({
        message: 'Enter your video prompt:',
        validate: (value) => {
          if (value.length < 10) {
            return 'Prompt must be at least 10 characters long';
          }
          return true;
        },
      });

      // Ask if they want to use the editor for multi-line
      const useEditor = await confirm({
        message: 'Would you like to use a text editor for more detailed editing?',
        default: false,
      });

      if (useEditor) {
        finalPrompt = await editor({
          message: 'Edit your prompt:',
          default: finalPrompt,
        });
      }
    }

    // Step 3: Configure model
    const model = (await select({
      message: 'Select model:',
      default: suggestedModel,
      choices: [
        {
          name: 'sora-2 (Standard)',
          value: 'sora-2',
          description: 'Good quality, faster generation',
        },
        {
          name: 'sora-2-pro (Premium)',
          value: 'sora-2-pro',
          description: 'Best quality, production-ready',
        },
      ],
    })) as SoraModel;

    // Step 4: Configure duration
    const seconds = parseInt(
      await select({
        message: 'Select video duration:',
        default: String(suggestedSeconds),
        choices: [
          { name: '4 seconds (Quick)', value: '4' },
          { name: '8 seconds (Standard)', value: '8' },
          { name: '12 seconds (Extended)', value: '12' },
        ],
      })
    ) as 4 | 8 | 12;

    // Step 5: Configure resolution
    const resolution = (await select({
      message: 'Select resolution:',
      default: suggestedResolution,
      choices: [
        {
          name: '1280x720 (Landscape HD)',
          value: '1280x720',
          description: 'Standard widescreen format',
        },
        {
          name: '1792x1024 (Landscape Wide)',
          value: '1792x1024',
          description: 'Wide cinematic format',
        },
        {
          name: '720x1280 (Portrait)',
          value: '720x1280',
          description: 'Vertical format for mobile',
        },
        {
          name: '1024x1792 (Portrait Tall)',
          value: '1024x1792',
          description: 'Tall vertical format',
        },
      ],
    })) as Resolution;

    // Step 6: Summary and confirmation
    printSummary(finalPrompt, model, seconds, resolution);

    const shouldGenerate = await confirm({
      message: 'Generate this video?',
      default: true,
    });

    if (!shouldGenerate) {
      console.log('\n❌ Video generation cancelled.');
      return;
    }

    // Step 7: Generate video
    console.log('\n🚀 Starting video generation...\n');

    const generator = new SoraVideoGenerator(config.apiKey!, {
      maxWaitTime: config.maxWaitTime,
      pollInterval: config.pollInterval,
      outputPath: config.outputDir || './videos',
      verbose: false,
    });

    const request: VideoGenerationRequest = {
      model,
      prompt: finalPrompt,
      duration: seconds,
      resolution,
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
    console.log(`\n\n✨ Success! Video generated in ${totalTime}s`);
    console.log(`📁 Saved to: ${videoPath}\n`);
    process.exit(0);

  } catch (error: any) {
    if (error.name === 'ExitPromptError') {
      console.log('\n\n👋 Goodbye!');
      process.exit(0);
    }
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

function getCategoryEmoji(category: string): string {
  const emojiMap: Record<string, string> = {
    'Anime & Animation': '⚡',
    'Cinematic': '🎬',
    'Product Showcase': '📦',
    'Social Media': '📱',
    'Abstract & Artistic': '🎨',
    'Nature & Wildlife': '🌿',
  };
  return emojiMap[category] || '🎥';
}
