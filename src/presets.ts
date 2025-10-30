import type { SoraModel, Resolution } from './types';

export interface PromptPreset {
  id: string;
  name: string;
  description: string;
  category: string;
  prompt: string;
  suggestedModel: SoraModel;
  suggestedSeconds: 4 | 8 | 12;
  suggestedResolution: Resolution;
}

export const PRESET_CATEGORIES = [
  'Anime & Animation',
  'Cinematic',
  'Product Showcase',
  'Social Media',
  'Abstract & Artistic',
  'Nature & Wildlife',
] as const;

export const PRESETS: PromptPreset[] = [
  // Anime & Animation
  {
    id: 'anime-fight',
    name: 'Anime Power-Up Scene',
    description: 'Two warriors powering up with dramatic energy effects',
    category: 'Anime & Animation',
    prompt: 'Anime style: Two powerful warriors facing each other, energy auras glowing around them, dramatic lightning effects, intense facial expressions, Dragon Ball Z art style, dynamic camera angle',
    suggestedModel: 'sora-2-pro',
    suggestedSeconds: 8,
    suggestedResolution: '1280x720',
  },
  {
    id: 'anime-conversation',
    name: 'Anime Character Dialogue',
    description: 'Characters having an animated conversation',
    category: 'Anime & Animation',
    prompt: 'Anime characters having a conversation, expressive facial animations, dynamic gestures, vibrant colors, professional anime art style',
    suggestedModel: 'sora-2',
    suggestedSeconds: 4,
    suggestedResolution: '1280x720',
  },

  // Cinematic
  {
    id: 'cinematic-sunset',
    name: 'Golden Hour Sunset',
    description: 'Beautiful cinematic sunset scene',
    category: 'Cinematic',
    prompt: 'Cinematic wide shot of golden hour sunset over the ocean, dramatic clouds, warm orange and pink tones, lens flare, slow camera movement, film grain, 35mm aesthetic',
    suggestedModel: 'sora-2-pro',
    suggestedSeconds: 8,
    suggestedResolution: '1792x1024',
  },
  {
    id: 'cinematic-drone',
    name: 'Epic Drone Shot',
    description: 'Sweeping aerial drone footage',
    category: 'Cinematic',
    prompt: 'Drone shot flying over misty mountains at sunrise, cinematic color grading, volumetric fog, god rays through clouds, smooth camera movement, epic scale',
    suggestedModel: 'sora-2-pro',
    suggestedSeconds: 12,
    suggestedResolution: '1792x1024',
  },
  {
    id: 'cinematic-city',
    name: 'Urban Night Scene',
    description: 'Nighttime city with neon lights',
    category: 'Cinematic',
    prompt: 'Cinematic night shot of futuristic city street, neon lights reflecting on wet pavement, rain falling, bokeh lights, cyberpunk aesthetic, moody atmosphere',
    suggestedModel: 'sora-2-pro',
    suggestedSeconds: 8,
    suggestedResolution: '1280x720',
  },

  // Product Showcase
  {
    id: 'product-tech',
    name: 'Tech Product Reveal',
    description: 'Modern tech product showcase',
    category: 'Product Showcase',
    prompt: 'Sleek smartphone rotating on white pedestal, studio lighting, glossy reflections, minimalist background, premium product photography aesthetic, smooth rotation',
    suggestedModel: 'sora-2-pro',
    suggestedSeconds: 4,
    suggestedResolution: '1024x1792',
  },
  {
    id: 'product-luxury',
    name: 'Luxury Item Close-Up',
    description: 'High-end product with elegant lighting',
    category: 'Product Showcase',
    prompt: 'Luxury watch close-up, dramatic lighting, gold and chrome details, black background, product photography, slow reveal, premium aesthetic',
    suggestedModel: 'sora-2-pro',
    suggestedSeconds: 4,
    suggestedResolution: '1024x1792',
  },

  // Social Media
  {
    id: 'social-hook',
    name: 'TikTok Hook',
    description: 'Fast-paced attention grabber',
    category: 'Social Media',
    prompt: 'Fast-paced montage of urban scenes, quick cuts, energetic movement, vibrant colors, TikTok style, vertical format, dynamic transitions',
    suggestedModel: 'sora-2',
    suggestedSeconds: 4,
    suggestedResolution: '720x1280',
  },
  {
    id: 'social-aesthetic',
    name: 'Instagram Aesthetic',
    description: 'Stylish Instagram-ready content',
    category: 'Social Media',
    prompt: 'Aesthetic coffee shop scene, warm lighting, cozy atmosphere, steam rising from cup, soft focus background, Instagram-worthy, peaceful vibe',
    suggestedModel: 'sora-2',
    suggestedSeconds: 4,
    suggestedResolution: '1024x1792',
  },

  // Abstract & Artistic
  {
    id: 'abstract-geometric',
    name: 'Geometric Animation',
    description: 'Abstract geometric shapes in motion',
    category: 'Abstract & Artistic',
    prompt: 'Abstract geometric shapes morphing and rotating, vibrant gradient colors, smooth transitions, minimalist design, modern motion graphics aesthetic',
    suggestedModel: 'sora-2',
    suggestedSeconds: 8,
    suggestedResolution: '1280x720',
  },
  {
    id: 'abstract-particles',
    name: 'Particle Flow',
    description: 'Flowing particles and light',
    category: 'Abstract & Artistic',
    prompt: 'Flowing particles forming abstract patterns, glowing light trails, deep space background, ethereal atmosphere, smooth fluid motion',
    suggestedModel: 'sora-2-pro',
    suggestedSeconds: 8,
    suggestedResolution: '1280x720',
  },

  // Nature & Wildlife
  {
    id: 'nature-forest',
    name: 'Forest Walkthrough',
    description: 'Peaceful forest scenery',
    category: 'Nature & Wildlife',
    prompt: 'Walking through sunlit forest, rays of light through trees, birds flying, peaceful atmosphere, nature documentary style, 4K quality',
    suggestedModel: 'sora-2-pro',
    suggestedSeconds: 8,
    suggestedResolution: '1792x1024',
  },
  {
    id: 'nature-ocean',
    name: 'Underwater Scene',
    description: 'Ocean life and coral reefs',
    category: 'Nature & Wildlife',
    prompt: 'Underwater shot of coral reef, colorful fish swimming, sunlight filtering through water, peaceful ocean sounds, nature documentary aesthetic',
    suggestedModel: 'sora-2-pro',
    suggestedSeconds: 8,
    suggestedResolution: '1280x720',
  },
];

export function getPresetsByCategory(category: string): PromptPreset[] {
  return PRESETS.filter((preset) => preset.category === category);
}

export function getPresetById(id: string): PromptPreset | undefined {
  return PRESETS.find((preset) => preset.id === id);
}

export function getAllCategories(): string[] {
  return Array.from(new Set(PRESETS.map((p) => p.category)));
}
