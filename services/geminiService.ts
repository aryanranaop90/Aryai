
import { GoogleGenAI, Modality } from "@google/genai";

export const generateImage = async (prompt: string): Promise<string> => {
  // It's recommended to create a new instance for each call in environments
  // where API keys might be dynamically managed (like aistudio).
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: prompt,
          },
        ],
      },
      config: {
          responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return base64ImageBytes;
      }
    }
    throw new Error("No image data found in the response. The prompt may have been blocked.");

  } catch (error) {
    console.error("Error generating image:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate image: ${error.message}`);
    }
    throw new Error("An unknown error occurred while generating the image.");
  }
};
