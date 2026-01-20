
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const getLovelyMotivation = async (todoCount: number) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `사용자가 오늘 처리해야 할 할일이 ${todoCount}개 남았습니다. 아주 러블리하고 다정하고 응원하는 말투로(한국어로) 50자 이내의 짧은 한마디를 해줘. 귀여운 이모지도 섞어서!`,
      config: {
          temperature: 0.9,
          topP: 0.95
      }
    });
    return response.text || "오늘도 너의 하루는 반짝일 거야! ✨";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "오늘도 너의 하루는 핑크빛으로 가득할 거야! 💕";
  }
};
