import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  console.log("STEP 1: extract route hit");

  const { bikeName } = await request.json();
  console.log("STEP 2: bikeName =", bikeName);

  if (typeof bikeName !== "string" || !bikeName.trim() || bikeName.length > 100) {
    console.log("FAIL: bikeName missing");
    return NextResponse.json(
      { error: "bikeName is required" },
      { status: 400 },
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  console.log("STEP 3: API key found?", !!apiKey);

  if (!apiKey) {
    console.log("FAIL: GEMINI_API_KEY is missing from .env");
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured on the server" },
      { status: 500 },
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `You are a motorcycle data assistant. Given the bike name "${bikeName}", return ONLY a valid JSON object (no markdown, no explanation, no code fences) with these exact fields:

{
  "name": "model name only, e.g. R15",
  "brand": "manufacturer, e.g. Yamaha",
  "modelYear": number (latest known model year),
  "category": "one of: Sport, Commuter, Cruiser, Naked, Adventure, Touring",
  "engineCc": number,
  "powerHp": number or null,
  "torqueNm": number or null,
  "topSpeedKmh": number or null,
  "weightKg": number or null,
  "price": number or null,
  "description": "a 2-3 sentence engaging description of the bike"
}

If you are not confident about a numeric field, use null rather than guessing. Respond with ONLY the JSON object, nothing else.`;

  try {
    console.log("STEP 4: calling Gemini...");

    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("AI request timed out")), 60000),
    );

    const response = await Promise.race([
      ai.models.generateContent({
        model: "gemini-flash-lite-latest",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      }),
      timeout,
    ]);

    const rawText = response.text ?? "";
    console.log("STEP 5: Gemini replied:", rawText);

    const cleanedText = rawText.replace(/```json|```/g, "").trim();

    try {
      const data = JSON.parse(cleanedText);
      console.log("STEP 6: success");
      return NextResponse.json(data);
    } catch (err) {
      console.log("FAIL: could not parse Gemini reply as JSON");
      return NextResponse.json(
        { error: "Failed to parse AI response", raw: rawText },
        { status: 500 },
      );
    }
  } catch (err: any) {
    console.error("FAIL: GEMINI ERROR:", err);
    const message = err?.message || String(err);
    return NextResponse.json(
      { error: "AI provider error", message },
      { status: 500 },
    );
  }
}
