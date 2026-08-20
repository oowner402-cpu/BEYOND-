import { storageService } from './storageService';
import { RelationshipGoal, UserProfile } from '../types';

export interface RegisterParams {
  email: string;
  password?: string;
  firstName: string;
  birthDate: string; // YYYY-MM-DD
  country: string;
  countryCode: string;
  city: string;
}

export function calculateAgeFromBirthdate(birthDateStr: string): number {
  if (!birthDateStr) return 0;
  const today = new Date();
  const birthDate = new Date(birthDateStr);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

export class AuthService {
  /**
   * Enforces 18+ requirement strictly
   */
  validateAge(birthDateStr: string): { isValid: boolean; age: number; error?: string } {
    const age = calculateAgeFromBirthdate(birthDateStr);
    if (isNaN(age) || age <= 0) {
      return { isValid: false, age: 0, error: 'Please enter a valid birth date.' };
    }
    if (age < 18) {
      return {
        isValid: false,
        age,
        error: 'You must be at least 18 years old to join BEYOND. Access is strictly restricted to adults.',
      };
    }
    return { isValid: true, age };
  }

  /**
   * Register a new user with 18+ validation
   */
  async register(params: RegisterParams): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
    const ageCheck = this.validateAge(params.birthDate);
    if (!ageCheck.isValid) {
      return { success: false, error: ageCheck.error };
    }

    const existingUsers = storageService.getAllProfiles();
    if (existingUsers.some(u => u.email.toLowerCase() === params.email.toLowerCase())) {
      return { success: false, error: 'An account with this email address already exists.' };
    }

    const newUser: UserProfile = {
      id: `user_${Date.now()}`,
      email: params.email,
      firstName: params.firstName.trim(),
      birthDate: params.birthDate,
      age: ageCheck.age,
      country: params.country,
      countryCode: params.countryCode,
      city: params.city,
      bio: '',
      relationshipGoal: 'open_to_relationship',
      interests: [],
      languages: ['English'],
      photos: [],
      personalityAnswers: [],
      personalityTraits: {
        social: 70,
        spontaneity: 70,
        communication: 70,
        adventure: 75,
        depth: 80,
      },
      lifestyle: {
        drinking: 'socially',
        smoking: 'never',
        workout: 'sometimes',
      },
      isVerified: false,
      isOnline: true,
      lastActive: 'Just now',
      incognitoMode: false,
      hideExactDistance: true,
      hideOnlineStatus: false,
      plan: 'FREE',
      role: 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storageService.setCurrentUser(newUser);
    return { success: true, user: newUser };
  }

  /**
   * Login with email or phone number
   */
  async login(identifier: string): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
    const all = storageService.getAllProfiles();
    const cleanId = identifier.toLowerCase().trim().replace(/[\s\-\.\(\)]/g, '');
    
    // Check if logging in as Supreme Owner Owen
    if (
      cleanId === '0877065534' ||
      cleanId === '84877065534' ||
      cleanId === '+84877065534' ||
      cleanId === 'oowner402@gmail.com' ||
      cleanId === 'owen'
    ) {
      const owen = all.find(
        u => u.email.toLowerCase() === 'oowner402@gmail.com' || u.id === 'user_owen_supreme_owner'
      );
      if (owen) {
        owen.role = 'owner';
        owen.plan = 'PREMIUM';
        owen.isVerified = true;
        storageService.setCurrentUser(owen);
        return { success: true, user: owen };
      }
    }

    const user = all.find(
      u =>
        u.email.toLowerCase() === identifier.toLowerCase().trim() ||
        (u.phone && u.phone.replace(/[\s\-\.\(\)]/g, '') === cleanId)
    );
    if (user) {
      if (user.isBanned) {
        return { success: false, error: 'This account has been suspended for safety and guidelines compliance.' };
      }
      storageService.setCurrentUser(user);
      return { success: true, user };
    }
    // Allow login as demo user
    if (identifier.includes('alex') || identifier.includes('demo') || identifier === '') {
      storageService.setCurrentUser(all[0]);
      return { success: true, user: all[0] };
    }
    return { success: false, error: 'Invalid email, phone number, or credentials. Please check and try again.' };
  }

  /**
   * OAuth Social Login (Google / Apple abstraction)
   */
  async loginWithOAuth(provider: 'google' | 'apple'): Promise<{ success: boolean; user: UserProfile }> {
    const all = storageService.getAllProfiles();
    const demoUser = all[0];
    storageService.setCurrentUser(demoUser);
    return { success: true, user: demoUser };
  }

  /**
   * Switch active user for demoing multi-perspective interactions (Alex, Daniel, Natt, Michael)
   */
  switchUser(userId: string): UserProfile | undefined {
    const user = storageService.getProfileById(userId);
    if (user) {
      storageService.setCurrentUser(user);
    }
    return user;
  }

  logout() {
    storageService.setCurrentUser(null);
  }
}

export const authService = new AuthService();
