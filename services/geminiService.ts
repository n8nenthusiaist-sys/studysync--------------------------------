import { GoogleGenAI } from "@google/genai";
import { User, StudyGroup } from "../types";

// Initialize Gemini Client
// Note: In a production app, these calls should ideally be proxied through a backend to secure the API key,
// or the user should provide their own key if it's a client-side tool.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeGroupCompatibility = async (user: User, group: StudyGroup): Promise<string> => {
  if (!process.env.API_KEY) {
    return "AI анализът не е наличен (Липсва API ключ). Тази група съвпада с вашите курсове.";
  }

  try {
    const prompt = `
      Действай като академичен съветник. Анализирай съвместимостта между студент и учебна група.
      
      Профил на студента:
      - Специалност: ${user.major}
      - Предпочитан стил: ${user.preferredStyle}
      - Курсове: ${user.courses.join(', ')}

      Детайли за учебната група:
      - Заглавие: ${group.title}
      - Курс: ${group.course}
      - Стил: ${group.style}
      - Описание: ${group.description}

      Дай прозрение от 2 изречения защо тази група е или не е подходяща за студента. Бъди насърчителен, но реалистичен. Отговори на български език.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Не може да се генерира прозрение.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "В момента не може да се генерира AI анализ за съвместимост.";
  }
};

export const generateIceBreaker = async (course: string): Promise<string> => {
  if (!process.env.API_KEY) return "Здравейте всички! Готови ли сте за учене?";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Генерирай кратък, забавен, академичен въпрос за разчупване на леда за учебна група, фокусирана върху предмета: ${course}. Да бъде под 15 думи и на български език.`,
    });
    return response.text || "Здравейте всички!";
  } catch (e) {
    return "Здравейте всички! Кой е готов да изкара отлична оценка?";
  }
};

export const summarizeResource = async (resourceName: string, resourceType: string): Promise<string> => {
  if (!process.env.API_KEY) return "AI Резюмето не е налично (Липсва API ключ).";

  try {
    const prompt = `
      Действай като учебен асистент. Студент е качил файл с име "${resourceName}" (Тип: ${resourceType}).
      
      Тъй като не мога да прочета съдържанието на файла в момента, моля, генерирай *симулирано* резюме на това какво може да съдържа този документ въз основа на заглавието му.
      
      Отговори на български език.
      Формат:
      1. Кратък преглед (1 изречение)
      2. 3 Ключови точки за учене (списък с тирета)
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Не може да се генерира резюме.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "В момента не може да се генерира резюме.";
  }
};