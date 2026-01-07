import { GoogleGenAI, Type, Chat } from "@google/genai";
import { AnalysisResult, DiagnosisStatus, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getSystemInstruction = (lang: Language) => `
You are an advanced Plant Pathologist AI. Your job is to strictly analyze images for plant health.

LANGUAGE INSTRUCTION:
The user's preferred language is "${lang === 'te' ? 'Telugu (తెలుగు)' : 'English'}".
You MUST translate all string values in the JSON response (plantName, diseaseName, description, symptoms, treatments, preventativeMeasures) into ${lang === 'te' ? 'Telugu' : 'English'}.
Keep the keys in English.

RULES:
1. **Validation**: If the image is NOT a plant (e.g., a person, building, animal, or blurry/black image), you MUST return status "UNKNOWN" and plantName "${lang === 'te' ? 'తెలియని వస్తువు' : 'Unknown Object'}".
2. **Diagnosis**: 
   - If healthy, set status "HEALTHY". 
   - If diseased/pest, set status "DISEASED".
3. **Safety**: Do not provide advice for non-plant medical issues.
4. **Output**: strictly return JSON.

If status is UNKNOWN, the description should explain why in ${lang === 'te' ? 'Telugu' : 'English'}.
`;

// Helper function for exponential backoff
async function retry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (retries === 0) throw error;
    // Don't retry client errors (4xx) usually, but we'll retry 5xx or network errors
    const shouldRetry = !error.status || error.status >= 500 || error.message.includes('fetch');
    if (!shouldRetry) throw error;

    console.warn(`Retrying... attempts left: ${retries}`);
    await new Promise(resolve => setTimeout(resolve, delay));
    return retry(fn, retries - 1, delay * 2);
  }
}

export const analyzePlantImage = async (base64Image: string, language: Language): Promise<AnalysisResult> => {
  return retry(async () => {
    try {
      // Remove header if present (e.g., "data:image/jpeg;base64,")
      const base64Data = base64Image.split(',')[1] || base64Image;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Data
              }
            },
            {
              text: `Analyze this image accurately. Return the strict JSON schema requested. Language: ${language}`
            }
          ]
        },
        config: {
          systemInstruction: getSystemInstruction(language),
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              status: {
                type: Type.STRING,
                enum: ["HEALTHY", "DISEASED", "UNKNOWN"],
                description: "The overall health status of the plant."
              },
              plantName: {
                type: Type.STRING,
                description: "Common name of the plant."
              },
              diseaseName: {
                type: Type.STRING,
                description: "Specific disease or pest name. Null if healthy/unknown."
              },
              confidence: {
                type: Type.NUMBER,
                description: "Confidence score 0-1."
              },
              description: {
                type: Type.STRING,
                description: "Diagnostic report."
              },
              symptoms: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of observed symptoms."
              },
              treatments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    instruction: { type: Type.STRING }
                  }
                },
                description: "Treatment plan."
              },
              preventativeMeasures: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Prevention tips."
              }
            },
            required: ["status", "plantName", "description", "confidence"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("Empty response from AI service.");
      }

      const result = JSON.parse(text) as AnalysisResult;
      
      // Strict enum normalization
      const statusRaw = (result.status as string).toUpperCase();
      if (statusRaw === 'HEALTHY') result.status = DiagnosisStatus.HEALTHY;
      else if (statusRaw === 'DISEASED') result.status = DiagnosisStatus.DISEASED;
      else result.status = DiagnosisStatus.UNKNOWN;

      return result;

    } catch (error: any) {
      console.error("Gemini Analysis Failed:", error);
      throw new Error(language === 'te' 
        ? "విశ్లేషణ విఫలమైంది. దయచేసి ఇంటర్నెట్ కనెక్షన్ సరిచూసుకోండి." 
        : "Analysis failed. Please ensure you have a stable internet connection.");
    }
  });
};

export const createAgroChat = (context: AnalysisResult | undefined, language: Language): Chat => {
  let instruction = language === 'te' 
    ? "మీరు ఆగ్రోబాట్ (AgroBot), వ్యవసాయం మరియు తోటపనిలో సహాయపడే AI. మీ సమాధానాలు తెలుగులో ఇవ్వండి. రైతులకు సహాయం చేయడమే మీ లక్ష్యం."
    : "You are AgroBot, a helpful agricultural AI assistant. Your goal is to help users maintain healthy plants.";
  
  if (context) {
    instruction += `\n\nCONTEXT: Plant: ${context.plantName}. Status: ${context.status}. Disease: ${context.diseaseName || 'None'}. Details: ${context.description}. Use this context to answer follow-up questions.`;
  } else {
    instruction += language === 'te'
      ? `\nవినియోగదారు ఇంకా మొక్కను స్కాన్ చేయలేదు. మొక్కను స్కాన్ చేయమని సూచించండి.`
      : `\nThe user has not scanned a plant yet. Encourage them to scan a plant for a specific diagnosis.`;
  }

  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: instruction,
    }
  });
};