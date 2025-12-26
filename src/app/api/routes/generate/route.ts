import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { title, content } = await req.json();
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Title: ${title}\nContent: ${content}\n\nReturn ONLY a JSON object: {"summary": "string", "questions": [{"id": 1, "question": "string", "options": ["a", "b", "c", "d"], "correctAnswer": 0}]}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    
    // This removes markdown backticks that cause the "Unexpected token" error
    const cleanedJson = text.replace(/```json|```/g, "").trim();
    
    return NextResponse.json(JSON.parse(cleanedJson));
  } catch (error) {
    console.error("Backend Error:", error);
    return NextResponse.json({ error: "Failed to generate quiz" }, { status: 500 });
  }
}