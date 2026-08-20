import { GoogleGenAI } from '@google/genai';
import { UserProfile } from '../types';

// Supported translation languages
export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'vi', name: 'Vietnamese (Tiếng Việt)', flag: '🇻🇳' },
  { code: 'th', name: 'Thai (ไทย)', flag: '🇹🇭' },
  { code: 'ja', name: 'Japanese (日本語)', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean (한국어)', flag: '🇰🇷' },
  { code: 'zh', name: 'Chinese (中文)', flag: '🇨🇳' },
  { code: 'fr', name: 'French (Français)', flag: '🇫🇷' },
  { code: 'es', name: 'Spanish (Español)', flag: '🇪🇸' },
  { code: 'de', name: 'German (Deutsch)', flag: '🇩🇪' },
  { code: 'pt', name: 'Portuguese (Português)', flag: '🇧🇷' },
  { code: 'it', name: 'Italian (Italiano)', flag: '🇮🇹' },
];

export type MessageTone = 'friendly' | 'flirty' | 'funny' | 'cute' | 'serious';

class GeminiAiService {
  private client: GoogleGenAI | null = null;
  private isInitialized = false;

  constructor() {
    try {
      const apiKey = process.env.GEMINI_API_KEY || (typeof window !== 'undefined' ? (window as unknown as { __GEMINI_KEY__?: string }).__GEMINI_KEY__ : '');
      if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
        this.client = new GoogleGenAI({ apiKey });
        this.isInitialized = true;
      }
    } catch {
      this.isInitialized = false;
    }
  }

  /**
   * Suggest reply options based on conversation history & desired tone
   */
  async suggestReplies(params: {
    partnerName: string;
    lastMessage: string;
    conversationHistory: { sender: string; text: string }[];
    tone?: MessageTone;
  }): Promise<string[]> {
    const tone = params.tone || 'friendly';
    
    if (this.client) {
      try {
        const historyText = params.conversationHistory.slice(-5).map(m => `${m.sender}: ${m.text}`).join('\n');
        const prompt = `You are an AI dating assistant for BEYOND, an international dating app for adult gay men.
Draft 3 distinct, authentic, natural-sounding reply suggestions for this conversation.
Tone requested: ${tone.toUpperCase()}.
Keep each suggestion 1-2 sentences maximum, natural, engaging, and culturally respectful.
Do not use generic clichés. Return ONLY a JSON array of 3 string items.

Conversation so far:
${historyText}
Latest message from ${params.partnerName}: "${params.lastMessage}"`;

        const response = await this.client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed.slice(0, 3);
          }
        }
      } catch (err) {
        console.warn('Gemini API call fallback to smart heuristics:', err);
      }
    }

    // High quality context-aware fallback replies
    const msg = params.lastMessage.toLowerCase();
    if (tone === 'flirty') {
      if (msg.includes('photo') || msg.includes('look') || msg.includes('smile')) {
        return [
          `You definitely made me smile when your photo popped up ✨`,
          `I love your style in that photo. Have you always had such great taste?`,
          `Not gonna lie, you have such great energy. What's your secret?`,
        ];
      }
      return [
        `I’d love to hear more about that—preferably over a coffee or cocktail sometime? 😉`,
        `You have such a charming way of putting things. Tell me more!`,
        `Honestly, talking to you is already making my evening a lot brighter ✨`,
      ];
    }

    if (tone === 'funny') {
      return [
        `Haha, that's iconic. 10/10 execution right there! 😂`,
        `Okay, you win the most unexpected message award of the day.`,
        `I won't judge, as long as there's a good story behind it!`,
      ];
    }

    if (tone === 'cute') {
      return [
        `That is honestly so sweet! ☕`,
        `Aw, I love that so much. You seem super genuine.`,
        `Sending good vibes your way! How has the rest of your week been?`,
      ];
    }

    if (tone === 'serious') {
      return [
        `I really appreciate you sharing that with me. It shows a lot about your values.`,
        `That sounds deeply rewarding. What inspired you to follow that path?`,
        `I agree completely—meaningful communication is what I value most too.`,
      ];
    }

    // Default Friendly
    return [
      `That sounds amazing! How long have you been into that?`,
      `I totally agree. By the way, what are your favorite spots around your city?`,
      `That sounds like a great plan! What else do you enjoy doing during your downtime?`,
    ];
  }

  /**
   * Translate text between languages
   */
  async translateText(text: string, targetLangName: string): Promise<string> {
    if (this.client) {
      try {
        const prompt = `Translate the following international dating message into ${targetLangName}. 
Preserve the warm, conversational tone, natural dating context, emojis, and emotional nuance.
Text to translate: "${text}"
Return ONLY the direct translation without quotes or extra explanation.`;

        const response = await this.client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        if (response.text) {
          return response.text.trim();
        }
      } catch (err) {
        console.warn('Gemini translate error, fallback:', err);
      }
    }

    // Smart heuristic mock translations for demo
    const lower = text.trim().toLowerCase();
    if (targetLangName.toLowerCase().includes('vietnam')) {
      if (lower.includes('hello') || lower.includes('hi')) return 'Chào bạn! Rất vui được làm quen với bạn ✨';
      if (lower.includes('how are you')) return 'Hôm nay bạn thế nào rồi?';
      if (lower.includes('coffee')) return 'Chúng mình cùng đi uống cà phê nhé? ☕';
      return `[Dịch sang Tiếng Việt]: ${text}`;
    }
    if (targetLangName.toLowerCase().includes('thai')) {
      if (lower.includes('hello') || lower.includes('hi')) return 'สวัสดีครับ ยินดีที่ได้รู้จักครับ 🙏✨';
      if (lower.includes('how are you')) return 'วันนี้เป็นอย่างไรบ้างครับ?';
      return `[แปลเป็นภาษาไทย]: ${text}`;
    }
    if (targetLangName.toLowerCase().includes('japan')) {
      if (lower.includes('hello') || lower.includes('hi')) return 'こんにちは！よろしくお願いします ✨';
      if (lower.includes('coffee')) return '今度カフェに行きませんか？☕';
      return `[日本語訳]: ${text}`;
    }
    if (targetLangName.toLowerCase().includes('french')) {
      if (lower.includes('hello') || lower.includes('hi')) return 'Salut ! Ravi de faire ta connaissance ✨';
      return `[Traduction]: ${text}`;
    }
    if (targetLangName.toLowerCase().includes('spanish')) {
      if (lower.includes('hello') || lower.includes('hi')) return '¡Hola! Encantado de conocerte ✨';
      return `[Traducción]: ${text}`;
    }

    return `[Translated to ${targetLangName}]: ${text}`;
  }

  /**
   * Adjust tone of a drafted message
   */
  async adjustTone(draft: string, tone: MessageTone): Promise<string> {
    if (this.client) {
      try {
        const prompt = `Rewrite this dating app message to have a ${tone.toUpperCase()} tone.
Original: "${draft}"
Keep it concise, natural, culturally thoughtful, and engaging.
Return ONLY the rewritten message.`;

        const response = await this.client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        if (response.text) {
          return response.text.trim();
        }
      } catch (err) {
        console.warn('Gemini adjustTone fallback:', err);
      }
    }

    // Heuristics
    switch (tone) {
      case 'flirty':
        return `${draft} ✨ (Also, you have such magnetic vibes)`;
      case 'funny':
        return `${draft} 😂 (Unless this is a test, in which case I definitely studied)`;
      case 'cute':
        return `${draft} ☕ Hope your day is going wonderfully!`;
      case 'serious':
        return `I wanted to genuinely say: ${draft}. I really appreciate thoughtful conversations.`;
      case 'friendly':
      default:
        return `${draft} 😊 How's your day treating you?`;
    }
  }

  /**
   * Explain slang and cultural nuances
   */
  async explainSlang(phrase: string, cityOrCulture: string): Promise<string> {
    if (this.client) {
      try {
        const prompt = `Explain the cultural meaning, context, and friendliness level of this local slang or phrase from ${cityOrCulture}:
Phrase: "${phrase}"
Provide a brief 1-2 sentence friendly explanation for an international traveler.`;

        const response = await this.client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });
        if (response.text) return response.text.trim();
      } catch (err) {
        console.warn('Gemini slang error:', err);
      }
    }

    return `In ${cityOrCulture}, "${phrase}" is commonly used in casual, friendly social settings to express warmth or a lighthearted invitation.`;
  }

  /**
   * Generate intelligent icebreaker conversation starters
   */
  async generateConversationStarter(userA: UserProfile, userB: UserProfile): Promise<string[]> {
    if (this.client) {
      try {
        const prompt = `Generate 3 personalized, charismatic conversation starters for User A to send to User B on BEYOND (gay dating app).
User A: ${userA.firstName}, from ${userA.city}, interests: ${userA.interests.join(', ')}
User B: ${userB.firstName}, from ${userB.city}, interests: ${userB.interests.join(', ')}, bio: "${userB.bio}"
Keep them non-creepy, charming, and related to shared interests or travel.
Return ONLY a JSON array of 3 strings.`;

        const response = await this.client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, 3);
        }
      } catch (err) {
        console.warn('Gemini icebreaker fallback:', err);
      }
    }

    const sharedInterests = userA.interests.filter(i => userB.interests.includes(i));
    const interestMention = sharedInterests.length > 0 ? sharedInterests[0] : 'travel';

    return [
      `Hey ${userB.firstName}! I noticed we both love ${interestMention}. What's your absolute favorite spot in ${userB.city}?`,
      `Hi ${userB.firstName}! Your profile has great energy ✨ Are you originally from ${userB.city} or did you move there?`,
      `Hey! Saw your photos—if you had to recommend one hidden gem in ${userB.city}, where would it be?`,
    ];
  }
}

export const geminiAiService = new GeminiAiService();
