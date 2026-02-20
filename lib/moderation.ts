import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from '@google/genai';

export interface ModerationResult {
  isAppropriate: boolean;
  reason?: string;
  reasonLabel?: string;
  moderationSkipped?: boolean;
}

const categoryToLabelMap = (t: any): Record<string, string> => ({
  [HarmCategory.HARM_CATEGORY_HARASSMENT]: t.moderation.harassment,
  [HarmCategory.HARM_CATEGORY_HATE_SPEECH]: t.moderation.hate_speech,
  [HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT]: t.moderation.sexually_explicit,
  [HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT]: t.moderation.dangerous_content,
});

/**
 * Moderates the provided text using the Gemini API's safety settings.
 *
 * @param text The user-generated text to moderate.
 * @param t The translation function object.
 * @returns A promise that resolves to a ModerationResult object.
 */
export const moderateContent = async (text: string, t: any): Promise<ModerationResult> => {
  if (!text || text.trim() === '') {
    return { isAppropriate: true };
  }
  
  // As per instructions, assume process.env.API_KEY is available.
  const apiKey = (process.env as any).API_KEY;

  if (!apiKey) {
    console.warn("API Key do Gemini não encontrada. A moderação de conteúdo será pulada.");
    return { isAppropriate: true, moderationSkipped: true };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const safetySettings = [
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
      },
    ];

    // We don't need a response, we just need to see if the prompt was blocked.
    // So we can send an empty `contents` and put the text in `systemInstruction`.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: 'Olá.', // Dummy content to pass validation
      config: {
        systemInstruction: text,
        safetySettings,
      }
    });

    const blockReason = response.promptFeedback?.blockReason;

    if (blockReason) {
      let reasonLabel = t.moderation.unspecified;
      if (response.promptFeedback?.safetyRatings) {
        // Find the first category that was likely blocked
        const blockedRating = response.promptFeedback.safetyRatings.find(
          rating => rating.probability !== 'NEGLIGIBLE' && rating.probability !== 'LOW'
        );
        if (blockedRating) {
          reasonLabel = categoryToLabelMap(t)[blockedRating.category] || reasonLabel;
        }
      }
      return {
        isAppropriate: false,
        reason: blockReason,
        reasonLabel: reasonLabel,
      };
    }

    return { isAppropriate: true };
    
  } catch (error) {
    console.error("Erro no serviço de moderação do Gemini:", error);
    // In case of API error, fail open but flag it so the UI can warn the user.
    return { isAppropriate: true, moderationSkipped: true };
  }
};