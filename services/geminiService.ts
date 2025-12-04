import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ExtractionResult, ExtractedItem } from "../types";

// Define the response schema for Gemini
const extractionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    extractedData: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          value: { type: Type.NUMBER, description: "The numerical value extracted." },
          originalString: { type: Type.STRING, description: "The original string representation of the number." },
          context: { type: Type.STRING, description: "A brief label or context describing what this number represents (e.g., 'Price', 'ID', 'Year')." },
          isDuplicate: { type: Type.BOOLEAN, description: "True if this number appears more than once in the dataset." }
        },
        required: ["value", "originalString", "context", "isDuplicate"]
      }
    },
    summary: { 
      type: Type.STRING, 
      description: "A short paragraph summarizing the data found and any patterns in the duplicates." 
    }
  },
  required: ["extractedData", "summary"]
};

export const analyzeContentWithGemini = async (
  content: string, 
  sourceUrl: string
): Promise<ExtractionResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please set it in the environment.");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
        You are a data extraction expert. 
        Analyze the following text content scraped from a webpage.
        Extract all significant numerical data points.
        Identify any duplicate numbers.
        
        Input Text:
        ${content.substring(0, 30000)} // Limit context window to be safe, though 2.5 flash has large context.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: extractionSchema,
        systemInstruction: "You are a precise data analyst. Your goal is to extract structured numerical data from unstructured HTML text content.",
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No data returned from AI.");
    }

    const parsed = JSON.parse(text);
    
    return {
      extractedData: parsed.extractedData,
      summary: parsed.summary,
      sourceUrl,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw new Error("Failed to process data with AI.");
  }
};