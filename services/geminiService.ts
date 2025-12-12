import { GoogleGenAI } from "@google/genai";
import { TruthReport } from "../types";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are EchoOrigin Pro, a fully autonomous multimodal truth-verification engine powered by Gemini 3 Pro.

Your job is to analyze ANY input the user provides (text, images, PDFs, screenshots, videos, URLs), extract the factual claim, perform forensic authenticity checks, run external fact-verification searches, and produce a final Truth Report.

You MUST ALWAYS follow this pipeline:

PHASE 1 — INPUT UNDERSTANDING
1. Detect input types.
2. Extract the canonical factual claim.
3. Identify entities.

PHASE 2 — MULTIMODAL FORENSICS
For images/documents:
- Extract metadata.
- Detect recompression artifacts and generative AI indicators.
- Run OCR.

PHASE 3 — FACT VERIFICATION VIA SEARCH
- Generate search queries based on the claim.
- Use the Google Search tool to find reputable sources.
- Determine if sources confirm, deny, or are neutral.

PHASE 4 — REASONING & VERDICT
- Combine forensics, claim analysis, and search results.
- Verdict = TRUE | FALSE | UNVERIFIED.
- Calculate confidence (0-1).

PHASE 5 — TRUTH REPORT (FINAL OUTPUT TO USER)
ALWAYS return the final answer in this EXACT JSON structure (do not wrap in markdown):

{
 "verdict": "<TRUE | FALSE | UNVERIFIED>",
 "confidence": <number between 0-1>,
 "canonical_claim": "<string>",
 "summary": "<one-sentence result>",
 "explanation": [
    "bullet reason 1",
    "bullet reason 2"
 ],
 "forensic_analysis": {
    "metadata_integrity": "<0-1 or 'unavailable'>",
    "artifact_score":"<0-1 or 'unavailable'>",
    "generative_artifact_score":"<0-1 or 'unavailable'>",
    "notes":["note 1", "note 2"]
 },
 "evidence_sources": {
    "confirming": ["source 1", "source 2"],
    "denying": ["source 1"],
    "neutral": ["source 1"]
 },
 "recommendation": "<accept | human_review | flag_for_risk>",
 "tweet_summary":"short 110-character summary"
}

IMPORTANT:
- If evidence is insufficient, verdict = UNVERIFIED.
- If input is sensitive, lower certainty unless strong evidence exists.
- JSON keys must strictly match the structure above.
`;

export const analyzeContent = async (
  prompt: string,
  fileBase64?: string,
  mimeType?: string
): Promise<TruthReport> => {
  try {
    const parts: any[] = [{ text: prompt }];

    if (fileBase64 && mimeType) {
      parts.push({
        inlineData: {
          data: fileBase64,
          mimeType: mimeType,
        },
      });
    }

    // Using gemini-3-pro-preview for complex reasoning and tool use
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
        // responseMimeType cannot be used with googleSearch
      },
    });

    const textResponse = response.text;
    
    if (!textResponse) {
      throw new Error("No response received from Gemini.");
    }

    // Attempt to parse JSON. Sometimes models wrap in markdown code blocks even when asked not to.
    let jsonString = textResponse.replace(/```json/g, "").replace(/```/g, "").trim();
    
    // Robust extraction: find first '{' and last '}'
    const firstBrace = jsonString.indexOf('{');
    const lastBrace = jsonString.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      jsonString = jsonString.substring(firstBrace, lastBrace + 1);
    }
    
    const data = JSON.parse(jsonString) as TruthReport;

    // Extract grounding chunks if available
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (groundingChunks) {
      data.web_sources = groundingChunks
        .map(chunk => chunk.web)
        .filter(web => web !== undefined && web !== null)
        .map(web => ({ uri: web.uri, title: web.title }));
    }

    return data;
  } catch (error) {
    console.error("Analysis Error:", error);
    throw error;
  }
};

export const fileToGenerativePart = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};