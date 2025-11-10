# 🎬 Sora 2 Video Generator CLI

A modern, easy-to-use CLI tool for generating videos with OpenAI's Sora 2 API. Built with Bun and TypeScript for blazing-fast performance.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Bun](https://img.shields.io/badge/Bun-%23000000.svg?style=flat&logo=bun&logoColor=white)](https://bun.sh)
[![TypeScript](https://img.shields.io/badge/TypeScript-%23007ACC.svg?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

## ✨ Features

- 🎨 **Interactive Mode**: Browse 15+ professionally crafted presets or write custom prompts
- 🚀 **All Sora 2 Models**: Support for `sora-2`, `sora-2-pro`, `sora-2-i2v`, and `sora-2-pro-i2v`
- 📝 **Text-to-Video**: Generate videos from text descriptions
- 🖼️ **Image-to-Video**: Transform static images into dynamic videos
- ⚡ **Real-time Progress**: Track generation status with progress updates
- 📥 **Smart Download**: Automatic fallback to `/content` endpoint when URL unavailable
- 🔄 **Video Retrieval**: Retrieve and download videos by ID with `--wait` option
- 🔧 **Flexible Config**: CLI options, config files, or environment variables
- 🎯 **Type-Safe**: Built with TypeScript for reliability
- ⚡ **Fast**: Powered by Bun for instant execution

## 📦 Installation

```bash
bun install
```

## 🔑 Setup

1. Get your OpenAI API key from [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
   - Sora 2 API requires ChatGPT Pro subscription or developer access
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Add your API key to `.env`:
   ```bash
   OPENAI_API_KEY=your_actual_api_key_here
   ```

## 🚀 Quick Start

### Interactive Mode (Recommended)

Launch the interactive prompt builder with presets:

```bash
bun run i
```

Features:
- 🎨 Browse 15+ presets across 6 categories
- ✏️ Customize any prompt inline
- 📝 Use your preferred text editor
- ⚙️ Configure all settings visually
- 👀 Preview before generating

### Command Line Mode

Generate a video directly:

```bash
# Basic usage
bun dev generate "A cat playing piano in a cozy living room"

# With custom settings (API limitations apply)
bun dev generate "Goku and Vegeta discussing AI" \
  --model sora-2-pro \
  --seconds 8 \
  --resolution 1280x720
```

## 📚 Commands

### `interactive` or `i`

Launch the interactive video generation mode:

```bash
bun run interactive
# or
bun run i
```

This provides:
- Category-based preset browser
- In-line prompt editing
- Text editor support
- Full configuration options
- Preview and confirmation

### `generate`

Generate a video from a text prompt:

```bash
bun dev generate <prompt> [options]
```

**Options:**

- `-m, --model <model>` - Model to use (default: `sora-2`)
  - `sora-2` - Standard text-to-video
  - `sora-2-pro` - Advanced text-to-video
  - `sora-2-i2v` - Standard image-to-video
  - `sora-2-pro-i2v` - Advanced image-to-video
- `-s, --seconds <seconds>` - Duration: `4`, `8`, or `12` seconds (API limitation)
- `-r, --resolution <res>` - Resolution (API limitation)
  - `720x1280` - Portrait
  - `1280x720` - Landscape (default)
  - `1024x1792` - Tall portrait
  - `1792x1024` - Wide landscape
- `-i, --image <url>` - Image URL (required for i2v models)
- `-o, --output <path>` - Output directory (default: `./videos`)

**Examples:**

```bash
# Basic generation
bun dev generate "A dog running on the beach"

# High-quality 8-second video
bun dev generate "Northern lights over mountains" \
  --model sora-2-pro \
  --seconds 8

# Image-to-video
bun dev generate "The person waves goodbye" \
  --model sora-2-i2v \
  --image "https://example.com/person.jpg"

# Vertical video for social media
bun dev generate "Product showcase animation" \
  --resolution 1024x1792 \
  --seconds 4
```

### `status`

Check the status of a video generation job:

```bash
bun run status <videoId>

# With verbose output (shows full API response)
bun run status <videoId> --verbose
```

**Example:**
```bash
bun run status video_69114a3d14188198a70fab445acac6b504dc0030edfecba6 --verbose
```

### `retrieve`

Retrieve and download a video by ID:

```bash
bun run retrieve <videoId>

# Wait for URL to become available (polls every 10s for up to 2 minutes)
bun run retrieve <videoId> --wait
```

**Example:**
```bash
bun run retrieve video_69114a3d14188198a70fab445acac6b504dc0030edfecba6
```

This command is useful when:
- Video generation completed but download failed
- You want to re-download a previously generated video
- URL wasn't available immediately after generation

### `download`

Download a completed video (requires video to be in 'completed' or 'succeeded' status):

```bash
bun run download <videoId> [--output <path>]
```

### `models`

List all available Sora 2 models:

```bash
bun run models
```

## 🎨 Preset Library

The interactive mode includes 15+ professionally crafted presets across 6 categories:

### 🌟 Cinematic & Nature
- Epic mountain landscape with dramatic lighting
- Ocean sunset with golden hour cinematography
- Northern lights over snowy forest

### 🍜 Food & Culinary
- Sushi chef preparing traditional rolls
- Coffee art pouring sequence
- Chocolate fountain slow motion

### 🎮 Anime & Animation
- Anime power-up transformation scene
- Studio Ghibli-style landscape
- Cyberpunk city chase sequence

### 🏙️ Urban & Street
- Tokyo street at night with neon signs
- New York yellow taxi in rain
- Skateboard trick in urban park

### 🔬 Sci-Fi & Fantasy
- Spaceship approaching alien planet
- Magic portal opening sequence
- Robot assembly line in future factory

### 🎭 Abstract & Artistic
- Colorful paint mixing in water
- Geometric shapes morphing
- Particle system explosion

Each preset includes:
- Professional prompt engineering
- Suggested model and settings
- Detailed scene descriptions
- Optimized for best results

## ⚙️ Configuration

Create a `.sorarc.json` file in your project root:

```json
{
  "defaultModel": "sora-2-pro",
  "defaultResolution": "1280x720",
  "defaultDuration": 4,
  "outputDir": "./videos",
  "maxWaitTime": 600000,
  "pollInterval": 5000
}
```

Or use environment variables in `.env`:

```bash
OPENAI_API_KEY=your_key_here
DEFAULT_MODEL=sora-2-pro
DEFAULT_RESOLUTION=1280x720
DEFAULT_DURATION=4
OUTPUT_DIR=./videos
```

## 📊 API Limitations & Guidelines

### Duration (seconds parameter)
- ✅ **Valid**: `4`, `8`, or `12` seconds only
- ❌ **Invalid**: Any other value (e.g., 10, 20, 30)
- Must be passed as a string to the API

### Resolution (size parameter)
- ✅ **Valid**:
  - `720x1280` - Portrait (9:16)
  - `1280x720` - Landscape (16:9, default)
  - `1024x1792` - Tall portrait
  - `1792x1024` - Wide landscape
- ❌ **Invalid**: Standard resolutions like 1920x1080, 1080p, 4K

### Models Comparison

| Model | Type | Best For | Quality | Speed |
|-------|------|----------|---------|-------|
| `sora-2` | Text-to-video | Quick tests, drafts | Good | Fast |
| `sora-2-pro` | Text-to-video | Production, complex scenes | Excellent | Slower |
| `sora-2-i2v` | Image-to-video | Animating images | Good | Fast |
| `sora-2-pro-i2v` | Image-to-video | High-quality animations | Excellent | Slower |

## 💡 Tips for Better Results

### 1. Be Specific with Details
```
❌ "A car driving"
✅ "Wide angle shot of a red sports car driving on a coastal highway at sunset,
   cinematic lighting, camera following from above"
```

### 2. Describe Actions Clearly
```
❌ "Cooking"
✅ "A chef tosses vegetables in a wok, flames rise dramatically,
   slow motion, professional kitchen lighting"
```

### 3. Set the Scene
```
❌ "Coffee shop"
✅ "A cozy coffee shop interior, morning light through windows,
   steam rising from fresh coffee, warm color grading"
```

### 4. Use Film Terminology
```
✅ "Drone shot descending over ancient ruins, golden hour,
   cinematic color grading, 24fps film aesthetic"
```

### 5. Specify Camera Movement
```
✅ "Tracking shot following a skateboarder, smooth gimbal movement,
   urban environment, shallow depth of field"
```

## 🔧 Development

```bash
# Run in development mode
bun dev generate "your prompt"

# Type checking
bun run type-check

# Build for production
bun run build

# Run production build
bun start generate "your prompt"

# Test build and types
bun run test
```

## 📁 Project Structure

```
sora-video-generator/
├── src/
│   ├── cli.ts           # CLI interface & commands
│   ├── generator.ts     # Video generation logic
│   ├── config.ts        # Configuration management
│   ├── types.ts         # TypeScript type definitions
│   ├── interactive.ts   # Interactive mode logic
│   └── presets.ts       # Preset prompt library
├── archive/
│   └── sora-video-generator.ts  # Legacy script
├── dist/                # Built files (generated)
├── videos/              # Generated videos (git-ignored)
├── .env                 # API keys (git-ignored)
├── .env.example         # Environment template
├── .sorarc.json         # Optional config (git-ignored)
├── LICENSE              # MIT license
├── package.json
├── tsconfig.json
└── README.md
```

## 🐛 Troubleshooting

### Video URL Not Available

```
⚠️  Video URL not available in response.
❌ Error: Video URL not available
```

**Solution**: This is normal behavior with Sora API. The tool automatically uses the `/content` endpoint to download the video. If it still fails in interactive mode, use:

```bash
bun run retrieve <videoId>
```

The video ID is shown in the error message.

### Video Generation Failed

```
❌ Error: video_generation_failed: Video generation failed due to an internal error.
```

**Causes**:
- Internal API errors (temporary)
- Complex prompts that are too demanding
- Longer videos (12s) have higher failure rates
- Server overload during peak hours

**Solutions**:
- Try again (often works on second attempt)
- Reduce video duration (use 4s or 8s instead of 12s)
- Simplify the prompt
- Try a different time of day

**Success Rates**:
- 4 seconds: ~85-90% ✅
- 8 seconds: ~70-80% ✅
- 12 seconds: ~50-60% ⚠️

### API Key Issues

```
Error: OpenAI API key is required
```

**Solution**: Set `OPENAI_API_KEY` in `.env` file or environment variable

### Duration Errors

```
400 Invalid type for 'seconds': expected one of '4', '8', or '12'
```

**Solution**: Only use 4, 8, or 12 seconds (API limitation)

```bash
bun dev generate "prompt" --seconds 8  # ✅ Valid
bun dev generate "prompt" --seconds 10 # ❌ Invalid
```

### Resolution Errors

```
400 Invalid value: '1920x1080'. Supported values are: '720x1280', '1280x720', '1024x1792', and '1792x1024'
```

**Solution**: Use one of the 4 supported resolutions:

```bash
bun dev generate "prompt" --resolution 1280x720    # ✅ Valid
bun dev generate "prompt" --resolution 1920x1080  # ❌ Invalid
```

### Image-to-Video Requirements

```
Error: Image URL is required for image-to-video models
```

**Solution**: Provide `--image <url>` when using `i2v` models:

```bash
bun dev generate "animation" \
  --model sora-2-i2v \
  --image "https://example.com/image.jpg"
```

### Videos API Not Found

```
undefined is not an object (evaluating 'this.openai.videos.create')
```

**Solution**: Ensure you have OpenAI SDK v6.7.0 or later:

```bash
bun install openai@latest
```

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📚 Documentation

- **[CHANGELOG.md](CHANGELOG.md)** - Version history and updates
- **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - Detailed troubleshooting guide (Portuguese)
- **[README.md](README.md)** - This file (main documentation)

## 📚 External Resources

- [OpenAI Sora Documentation](https://openai.com/sora)
- [OpenAI API Reference](https://platform.openai.com/docs)
- [Bun Documentation](https://bun.sh/docs)
- [Commander.js Docs](https://github.com/tj/commander.js)

## 🔄 How Video Download Works

This tool implements a robust video download system with automatic fallback:

1. **Primary Method**: Attempts to download using the `url` field from the API response
2. **Fallback Method**: If URL is not available, uses the `/v1/videos/{id}/content` endpoint
3. **Status Handling**: Recognizes both `completed` and `succeeded` as valid completion states
4. **Automatic Retry**: Interactive mode automatically downloads using the best available method

### Technical Details

The Sora API sometimes returns videos with status `completed` but without a `url` field. This is expected behavior. Our implementation:

- ✅ Detects when URL is missing
- ✅ Automatically switches to direct content download
- ✅ Uses proper authentication headers
- ✅ Handles large video files efficiently
- ✅ Provides clear error messages with recovery instructions

**Example API Response (URL not available):**
```json
{
  "id": "video_69114a3d14188198a70fab445acac6b5",
  "status": "completed",
  "progress": 100,
  "model": "sora-2",
  "prompt": "Your prompt here",
  "seconds": "8",
  "size": "1280x720"
  // Note: 'url' field is missing
}
```

In this case, the tool automatically uses:
```
GET https://api.openai.com/v1/videos/{videoId}/content
Authorization: Bearer YOUR_API_KEY
```

## ⚠️ Important Notes

- Sora 2 API requires ChatGPT Pro subscription or developer access
- API keys should never be committed to version control
- Generated videos are automatically saved to the `videos/` directory
- The `.env` file is git-ignored for security
- Video generation can fail intermittently - this is normal API behavior
- Always save the video ID from error messages for later retrieval

## 🙏 Acknowledgments

Built with:
- [Bun](https://bun.sh) - Fast JavaScript runtime
- [OpenAI Sora](https://openai.com/sora) - Video generation API
- [Commander.js](https://github.com/tj/commander.js) - CLI framework
- [@inquirer/prompts](https://github.com/SBoudrias/Inquirer.js) - Interactive prompts

---

Made with ❤️ by the Sora Video Generator community
