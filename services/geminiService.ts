import { GoogleGenAI, Type } from "@google/genai";
import { IncidentType } from '../types';

// Safely retrieve API Key
const API_KEY = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const analyzeIncident = async (description: string, type: IncidentType) => {
  if (!API_KEY) {
    console.warn("Gemini API Key missing. Skipping AI analysis.");
    return {
      severity: 'MEDIUM', // Default fallback
      analysis: 'AI Analysis unavailable (Missing API Key).'
    };
  }

  try {
    const prompt = `
      Analyze the following election incident report.
      Type: ${type}
      Description: "${description}"
      
      Tasks:
      1. Assess the severity (LOW, MEDIUM, HIGH, CRITICAL) based on threat to election integrity or safety.
      2. Provide a 1-sentence executive summary of the risk.
      
      Respond in JSON.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            severity: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
            analysis: { type: Type.STRING }
          },
          required: ['severity', 'analysis']
        }
      }
    });

    const jsonText = response.text || '{}';
    return JSON.parse(jsonText);

  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return {
      severity: 'MEDIUM',
      analysis: 'AI Analysis failed due to an error.'
    };
  }
};

export const generateElectionSummary = async (tallies: any[], incidents: any[]) => {
  if (!API_KEY) return "AI Summary unavailable.";

  try {
    const dataContext = JSON.stringify({
      totalReports: tallies.length,
      recentIncidents: incidents.slice(0, 5).map(i => ({ type: i.type, desc: i.description }))
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are an election monitoring expert. Generate a brief, neutral, 2-sentence status update based on this data snapshot: ${dataContext}`,
    });
    
    return response.text;
  } catch (e) {
    return "Unable to generate summary.";
  }
};
