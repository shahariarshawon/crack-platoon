import { GoogleGenAI } from '@google/genai';
import { GeminiClassificationOutput, GeminiClassificationOutputSchema } from '@smart-waste/shared';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

let ai: GoogleGenAI | null = null;
if (GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  } catch (err) {
    console.warn('Failed to initialize GoogleGenAI SDK:', err);
  }
}

const SYSTEM_PROMPT = `
You are a waste classification AI model for Bangladesh.
Analyze the visible waste in the image and classify it strictly into ONE of the following categories:
- ORGANIC (e.g. food waste, vegetable peels, fruit waste, organic leaves)
- RECYCLABLE (e.g. clean plastic bottles, cardboard, paper, aluminum cans, glass bottles)
- NON_RECYCLABLE (e.g. soiled packaging, styrofoam, polythene bags, disposable cutlery)
- MIXED (e.g. multiple incompatible waste types mixed in a single bag)
- UNKNOWN (if image is dark, blurry, unreadable, or not waste)

Rules:
1. Do not invent invisible items.
2. Provide concise, household-friendly Bangladeshi waste separation instructions.
3. If confidence is below 0.70, set needsManualReview to true.
4. Output MUST be valid JSON only, matching the exact JSON schema requested.
`;

export class GeminiService {
  public static async classifyWasteImage(
    buffer: Buffer,
    mimeType: string
  ): Promise<GeminiClassificationOutput> {
    if (!ai || !GEMINI_API_KEY) {
      // Fallback when API key is not configured in environment
      return {
        wasteType: 'UNKNOWN',
        confidence: 0,
        detectedItems: ['unclassified image'],
        isMixed: false,
        needsManualReview: true,
        separationInstruction: 'Please select the waste category manually before requesting collection.',
        shortReason: 'AI service unavailable or API key not configured.',
      };
    }

    try {
      const base64Image = buffer.toString('base64');
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [
          SYSTEM_PROMPT,
          {
            inlineData: {
              data: base64Image,
              mimeType,
            },
          },
        ],
        config: {
          responseMimeType: 'application/json',
        },
      });

      const text = response.text || '';
      const parsedJson = JSON.parse(text);
      const validated = GeminiClassificationOutputSchema.parse(parsedJson);

      return validated;
    } catch (error) {
      console.warn('Gemini AI waste classification failed, using low-confidence fallback:', error);
      return {
        wasteType: 'UNKNOWN',
        confidence: 0,
        detectedItems: ['unclear image'],
        isMixed: false,
        needsManualReview: true,
        separationInstruction: 'Please inspect your waste and select the appropriate category manually.',
        shortReason: 'AI response error or low confidence.',
      };
    }
  }
}
