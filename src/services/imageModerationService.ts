import { UserPhoto } from '../types';

export interface ModerationResult {
  isSafe: boolean;
  categories: {
    explicitNudity: boolean;
    violence: boolean;
    hateSymbols: boolean;
    spam: boolean;
  };
  reason?: string;
}

class ImageModerationService {
  /**
   * Evaluates image safety before approving for public profile display
   */
  async checkImageSafety(imageUrlOrBase64: string): Promise<ModerationResult> {
    // Simulate AI vision content moderation check
    await new Promise(resolve => setTimeout(resolve, 400));

    // Sample safety heuristics for demo URLs
    if (imageUrlOrBase64.includes('nsfw') || imageUrlOrBase64.includes('explicit')) {
      return {
        isSafe: false,
        categories: {
          explicitNudity: true,
          violence: false,
          hateSymbols: false,
          spam: false,
        },
        reason: 'Image contains prohibited explicit adult content.',
      };
    }

    return {
      isSafe: true,
      categories: {
        explicitNudity: false,
        violence: false,
        hateSymbols: false,
        spam: false,
      },
    };
  }

  /**
   * Curated high quality avatars for easy upload simulation
   */
  getPresetSamplePhotos(): { label: string; url: string }[] {
    return [
      {
        label: 'Urban Minimalist',
        url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
      },
      {
        label: 'Coastal & Surfing',
        url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80',
      },
      {
        label: 'Creative Studio',
        url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
      },
      {
        label: 'Cafe & Travel',
        url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=800&q=80',
      },
      {
        label: 'Natural Golden Hour',
        url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80',
      },
      {
        label: 'Modern European',
        url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80',
      },
    ];
  }
}

export const imageModerationService = new ImageModerationService();
