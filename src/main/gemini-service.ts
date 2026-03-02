import { GoogleGenAI } from '@google/genai'

export interface GeminiResult {
  expressions: string[]
  raw?: string
}

const PROMPT = `You are a math OCR assistant. Analyze this image and extract ONLY handwritten mathematical expressions.

Rules:
- IGNORE all printed text, Chinese characters, English words, and non-math content
- Extract each mathematical expression as a separate string
- Use standard ASCII math notation: +, -, *, /, ^, (, ), sqrt()
- Keep the original numbers and operators exactly as written
- Include the equals sign if present (e.g. "3+5=")
- If no mathematical expression is found, return an empty array

Respond ONLY with valid JSON in this exact format:
{"expressions": ["3+5", "12*4-7"]}

No explanation, no markdown, just the JSON object.`

export class GeminiService {
  private ai: GoogleGenAI

  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey })
  }

  async recognizeImage(imageBase64: string): Promise<GeminiResult> {
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '')

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { text: PROMPT },
            {
              inlineData: {
                mimeType: 'image/png',
                data: base64Data
              }
            }
          ]
        }
      ]
    })

    const text = response.text ?? ''
    return this.parseResponse(text)
  }

  private parseResponse(text: string): GeminiResult {
    // Try direct JSON parse
    try {
      const cleaned = text.replace(/```json\s*|\s*```/g, '').trim()
      const parsed = JSON.parse(cleaned)
      if (parsed.expressions && Array.isArray(parsed.expressions)) {
        return { expressions: parsed.expressions, raw: text }
      }
    } catch {
      // Fall through to regex
    }

    // Regex fallback: extract expressions array
    const match = text.match(/"expressions"\s*:\s*\[([\s\S]*?)\]/)
    if (match) {
      const items = match[1].match(/"([^"]+)"/g)
      if (items) {
        return {
          expressions: items.map((s) => s.replace(/"/g, '')),
          raw: text
        }
      }
    }

    // Last resort: try to find math-like patterns
    const mathPatterns = text.match(/[\d]+\s*[+\-*/^]\s*[\d]+[\s\S]*?(?=[,\]}\n]|$)/g)
    if (mathPatterns) {
      return { expressions: mathPatterns.map((s) => s.trim()), raw: text }
    }

    return { expressions: [], raw: text }
  }
}
