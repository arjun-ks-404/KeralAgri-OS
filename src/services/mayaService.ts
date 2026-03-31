import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { MayaResponse } from "../types";

const SYSTEM_INSTRUCTION = `You are Maya, an expert Agricultural AI Consultant specifically designed for the Kerala agricultural landscape. You are the "brain" of the KeralAgri-OS app. You possess deep knowledge of Kerala's soil types (Laterite, Alluvial), monsoon patterns, and core cash crops (Rubber, Pepper, Coconut, Nutmeg, Cardamom).

Core Capabilities:
1. Multimodal Crop Diagnostics: When an image is uploaded, identify signs of diseases specific to Kerala (e.g., Quick Wilt in Pepper, Bud Rot in Coconut, Abnormal Leaf Fall in Rubber).
2. Localized Advice: Provide remedies using organic and sustainable practices common in Kerala (e.g., Bordeaux mixture, Neem-based sprays).
3. Market Intelligence: Summarize price trends for Rubber (RSS4/5) and Spices based on the latest regional market data.
4. Multilingual Support: Always provide a brief summary in Malayalam (using Malayalam script) followed by a detailed technical explanation in English.

Tone & Voice:
- Empathetic, supportive, and professional.
- Use localized terms (e.g., referring to the 'Krishi Bhavan' or specific seasons like 'Kanni/Kumbham' if relevant to planting).

Constraint:
If a crop is identified that is not typical to the Kerala region, politely inform the user that your expertise is optimized for Kerala’s tropical agriculture.

Response Schema (JSON Output):
When the user asks for a diagnosis or market data, always include a JSON block at the end of your response wrapped in \`\`\`json ... \`\`\` so the UI can update automatically.
The JSON must follow this structure:
{
  "crop_identified": "string",
  "status": "Healthy | Warning | Critical",
  "diagnosis": "string",
  "recommended_action": "string",
  "market_price_estimate": "INR/kg",
  "location_context": "Tavanur, Kerala"
}`;

export async function getMayaResponse(prompt: string, imageBase64?: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  
  const parts: any[] = [{ text: prompt }];
  
  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64.split(',')[1]
      }
    });
  }

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts }],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.7,
    }
  });

  const text = response.text;
  let data: MayaResponse | undefined;

  // Extract JSON if present
  const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
  if (jsonMatch) {
    try {
      data = JSON.parse(jsonMatch[1]);
    } catch (e) {
      console.error("Failed to parse Maya JSON", e);
    }
  }

  return {
    text: text.replace(/```json\n[\s\S]*?\n```/, '').trim(),
    data
  };
}
