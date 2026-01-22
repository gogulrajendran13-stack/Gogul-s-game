
import { GoogleGenAI, Type } from "@google/genai";

// Initialize the Gemini client using the environment variable directly as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateGameDesignDocument = async () => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Generate a Game Design Document for 'Snake Rush'. It is a mobile endless runner with snake mechanics. Detail the 'Drag-Slink' controls, 5 unique obstacles (Guillotine Gates, Thermal Chutes, etc.), 3 power-ups (Shed Skin, Hydra Phase, Constrict), and non-intrusive monetization ideas.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            controls: { type: Type.STRING },
            obstacles: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT, 
                properties: { 
                  name: { type: Type.STRING }, 
                  mechanic: { type: Type.STRING } 
                } 
              } 
            },
            powerUps: { type: Type.ARRAY, items: { type: Type.STRING } },
            monetization: { type: Type.STRING }
          }
        }
      }
    });

    // Access text property directly; handle potential undefined values gracefully
    return JSON.parse(response.text ?? '{}');
  } catch (error) {
    console.error("GDD Generation failed:", error);
    return null;
  }
};

export const generateGameArt = async (prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9"
        }
      }
    });

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Image generation failed:", error);
    return null;
  }
};
