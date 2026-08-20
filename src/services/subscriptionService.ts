import { storageService } from './storageService';
import { UserProfile } from '../types';

export interface PlanFeature {
  name: string;
  includedInFree: boolean;
  includedInPlus: boolean;
  includedInPremium: boolean;
  description: string;
}

export const PLAN_FEATURES: PlanFeature[] = [
  {
    name: 'Unlimited Likes',
    includedInFree: false,
    includedInPlus: true,
    includedInPremium: true,
    description: 'Connect without daily swipe limits',
  },
  {
    name: 'Global Mode & Passport',
    includedInFree: true,
    includedInPlus: true,
    includedInPremium: true,
    description: 'Explore and match with people in any city worldwide',
  },
  {
    name: 'Travel Mode Trips',
    includedInFree: false,
    includedInPlus: true,
    includedInPremium: true,
    description: 'Publish trips and connect with locals & other travelers',
  },
  {
    name: 'Unlimited Real-time Translation',
    includedInFree: false,
    includedInPlus: true,
    includedInPremium: true,
    description: 'Translate messages across 10+ languages instantly',
  },
  {
    name: 'Incognito & Stealth Mode',
    includedInFree: false,
    includedInPlus: true,
    includedInPremium: true,
    description: 'Only be visible to profiles you have actively liked',
  },
  {
    name: 'Gemini AI Dating Assistant',
    includedInFree: false,
    includedInPlus: false,
    includedInPremium: true,
    description: 'Smart replies, tone adjustments & icebreaker recommendations',
  },
  {
    name: 'Deep Compatibility Matchmaking',
    includedInFree: true,
    includedInPlus: true,
    includedInPremium: true,
    description: 'Detailed 8-factor score and "Why You Match" breakdown',
  },
  {
    name: 'Priority Profile Boost',
    includedInFree: false,
    includedInPlus: false,
    includedInPremium: true,
    description: 'Get up to 3x more visibility in your favorite destination cities',
  },
];

class SubscriptionService {
  /**
   * Process checkout simulation
   */
  async processCheckout(
    tier: 'PLUS' | 'PREMIUM',
    paymentMethod: 'stripe' | 'apple_pay' | 'google_pay'
  ): Promise<{ success: boolean; error?: string }> {
    await new Promise(resolve => setTimeout(resolve, 800));

    storageService.updateCurrentUser({
      plan: tier,
    });

    storageService.addNotification({
      id: `notif_${Date.now()}`,
      userId: storageService.getCurrentUser()?.id || '',
      type: 'system',
      title: `Welcome to BEYOND ${tier}! ✨`,
      body: `Your subscription is active. Enjoy exclusive global features and travel mode.`,
      read: false,
      createdAt: 'Just now',
    });

    return { success: true };
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(): Promise<{ success: boolean }> {
    storageService.updateCurrentUser({
      plan: 'FREE',
    });
    return { success: true };
  }

  /**
   * Feature permission checks
   */
  canUseAiAssistant(user: UserProfile | null): boolean {
    if (!user) return false;
    return user.plan === 'PREMIUM' || user.role === 'admin';
  }

  canUseTravelMode(user: UserProfile | null): boolean {
    if (!user) return false;
    return user.plan === 'PLUS' || user.plan === 'PREMIUM' || user.role === 'admin';
  }

  canUseIncognito(user: UserProfile | null): boolean {
    if (!user) return false;
    return user.plan === 'PLUS' || user.plan === 'PREMIUM' || user.role === 'admin';
  }
}

export const subscriptionService = new SubscriptionService();
