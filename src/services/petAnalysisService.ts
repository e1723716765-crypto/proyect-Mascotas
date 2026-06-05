import { GoogleGenerativeAI } from "@google/generative-ai";

// ⚠️ Reemplaza con tu API Key de Google AI Studio: https://aistudio.google.com/
const API_KEY = "AQ.Ab8RN6IwNge970ShU5xoUV43zmh3hL61qQ7n1qBtKQ_si_puOw";

const genAI = new GoogleGenerativeAI(API_KEY);

export interface PetAnalysisResult {
  raza: string;
  confianzaRaza: string;
  edad_estimada: string;
  condicion_general: string;
  observaciones_salud: string[];
  cuidados_recomendados: string[];
  personalidad_probable: string;
  nivel_actividad: string;
  error?: string;
}

/**
 * Convierte una imagen en base64 para enviársela a Gemini Vision
 */
async function imageUriToBase64(uri: string): Promise<{ base64: string; mimeType: string }> {
  const response = await fetch(uri);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      resolve({ base64, mimeType: blob.type || "image/jpeg" });
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Analiza una foto de mascota usando Gemini Vision
 * @param imageUri - URI local de la imagen (obtenida con expo-image-picker)
 */
export async function analyzePetPhoto(imageUri: string): Promise<PetAnalysisResult> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const { base64, mimeType } = await imageUriToBase64(imageUri);

    const prompt = `Eres un experto veterinario y cinólogo/felino. Analiza esta foto de mascota y responde ÚNICAMENTE con un JSON válido (sin markdown, sin backticks) con esta estructura exacta:

{
  "raza": "nombre de la raza o mezcla detectada",
  "confianzaRaza": "Alta / Media / Baja",
  "edad_estimada": "rango de edad estimado (ej: 1-2 años, cachorro, adulto mayor)",
  "condicion_general": "Excelente / Buena / Regular / Necesita atención",
  "observaciones_salud": ["observación 1", "observación 2"],
  "cuidados_recomendados": ["cuidado 1", "cuidado 2", "cuidado 3"],
  "personalidad_probable": "descripción breve del temperamento típico de la raza",
  "nivel_actividad": "Bajo / Moderado / Alto / Muy Alto"
}

Si no hay una mascota visible en la imagen, responde con:
{"error": "No se detectó una mascota en la imagen"}`;

    const result = await model.generateContent([
      { inlineData: { data: base64, mimeType } },
      prompt,
    ]);

    const text = result.response.text().trim();

    // Limpiar posibles backticks si el modelo los incluye de todos modos
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed: PetAnalysisResult = JSON.parse(clean);
    return parsed;
  } catch (error: any) {
    console.error("Error analizando mascota:", error);
    return {
      raza: "",
      confianzaRaza: "",
      edad_estimada: "",
      condicion_general: "",
      observaciones_salud: [],
      cuidados_recomendados: [],
      personalidad_probable: "",
      nivel_actividad: "",
      error: error?.message || "Error desconocido al analizar la imagen",
    };
  }
}