# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.0] - 2025-11-10

### Added
- **Smart Video Download**: Automatic fallback to `/v1/videos/{id}/content` endpoint when URL is not available in API response
- **`retrieve` command**: New command to retrieve and download videos by ID
  - `--wait` flag: Polls for URL availability (every 10s for up to 2 minutes)
- **`status` command improvements**: Added `--verbose` flag to show full API response
- **Enhanced error messages**: Clear instructions with video ID when download fails
- **npm scripts**: Added `retrieve`, `status`, and `download` scripts to package.json

### Changed
- **Status handling**: Now recognizes both `completed` and `succeeded` as valid completion states
- **Interactive mode**: Automatically downloads videos using `/content` endpoint when URL is unavailable
- **Download logic**: Improved robustness with automatic method selection
- **Error recovery**: Better guidance for users when videos fail to download initially

### Fixed
- **Video URL not available**: Fixed issue where videos with status `completed` but no URL field would fail to download
- **Download failures**: Videos now download successfully even when API doesn't return URL immediately
- **Status polling**: Improved waiting logic for video completion

### Technical Details

#### Video Download Flow
1. Check if video status is `completed` or `succeeded`
2. If `url` field exists, use traditional download method
3. If `url` field is missing, use direct content endpoint: `GET /v1/videos/{id}/content`
4. Save video to `videos/` directory with timestamp

#### API Response Handling
- Handles API responses without `url` field gracefully
- Automatic retry with exponential backoff when using `--wait` flag
- Proper error messages with actionable recovery steps

## [2.0.0] - 2025-11-09

### Added
- Complete rewrite with TypeScript and Bun
- Interactive mode with 15+ professionally crafted presets
- Support for all Sora 2 models (sora-2, sora-2-pro, sora-2-i2v, sora-2-pro-i2v)
- Real-time progress tracking
- Configuration file support (.sorarc.json)
- Environment variable configuration
- Comprehensive CLI with multiple commands
- Type-safe implementation

### Changed
- Migrated from single script to modular architecture
- Improved error handling and user feedback
- Better prompt engineering with presets
- Enhanced configuration management

## [1.0.0] - 2025-11-08

### Added
- Initial release
- Basic video generation with Sora API
- Command-line interface
- Environment variable configuration

---

## Upgrade Guide

### From 2.0.0 to 2.1.0

No breaking changes. All existing functionality remains the same with improvements:

1. **Automatic Benefits**: Videos now download automatically even when URL is not available
2. **New Commands**: Use `bun run retrieve <videoId>` to manually retrieve videos
3. **Better Debugging**: Use `bun run status <videoId> --verbose` for detailed information

### Migration Notes

If you were experiencing issues with videos not downloading:
- Update to 2.1.0: `git pull origin main && bun install`
- Videos will now download automatically
- Use `retrieve` command for any previously failed downloads

---

## Known Issues

### API Limitations
- Video generation can fail with `video_generation_failed` error (API-side issue)
- Success rates vary by duration: 4s (~85-90%), 8s (~70-80%), 12s (~50-60%)
- Complex prompts have higher failure rates

### Workarounds
- Retry failed generations (often succeeds on second attempt)
- Use shorter durations (4s or 8s) for better reliability
- Simplify prompts if experiencing frequent failures
- Try generation during off-peak hours

---

## Future Roadmap

### Planned Features
- [ ] Batch video generation with queue management
- [ ] Video preview thumbnails
- [ ] Prompt templates with variables
- [ ] Video history and management
- [ ] Webhook support for async notifications
- [ ] Cost tracking and usage analytics
- [ ] Video editing and post-processing
- [ ] Cloud storage integration (S3, GCS, etc.)

### Under Consideration
- [ ] Web UI for non-technical users
- [ ] Video comparison and A/B testing
- [ ] Prompt optimization suggestions
- [ ] Integration with video editing tools
- [ ] API rate limiting and queue management

---

## Support

For issues, questions, or contributions:
- GitHub Issues: https://github.com/OxFrancesco/sora-video-generator/issues
- Documentation: See README.md
- Examples: Check the presets in `src/presets.ts`

