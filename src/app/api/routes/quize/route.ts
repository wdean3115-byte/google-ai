import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { geminiModel } from "@/gemini"
 
export async function POST(req: Request) {
  try {
    const { userId } = auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
 
    const { articleId } = await req.json();
    if (!articleId)
      return new NextResponse("Missing articleId", { status: 400 });
 
    const article = await prisma.article.findUnique({
      where: { id: articleId },
    });
    if (!article || !article.summary) {
      return new NextResponse("Article not found or missing summary", {
        status: 404,
      });
    }
 
    const prompt = `
Дараах хураангуй дээр үндэслэн 3-5 асуулттай quiz үүсгээд JSON форматтай буцаа:
[
  { "question": "...", "options": ["A","B","C","D"], "answer": "A" }
]
 
Хураангуй:
${article.summary}
`;
 
    const result = await geminiModel.generateContent(prompt);
    const text = result?.response?.text?.() ?? "";
 
    let questions;
    try {
      questions = JSON.parse(text);
      if (!Array.isArray(questions))
        throw new Error("Parsed quiz is not an array");
    } catch (parseErr) {
      console.error(
        "Failed to parse quiz JSON from Gemini:",
        parseErr,
        "raw:",
        text
      );
      return new NextResponse("Failed to parse quiz JSON", { status: 500 });
    }
 
    const quiz = await prisma.quiz.create({
      data: {
        articleId,
        questions,
      },
    });
 
    return NextResponse.json(quiz, { status: 201 });
  } catch (err) {
    console.error("QUIZ API ERROR:", err);
    return new NextResponse("Server error", { status: 500 });
  }
}