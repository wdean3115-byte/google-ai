import { NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import prisma from "@/app/prisma/migrations";
import { genAI } from "@/gemini";
 
export async function POST(req: Request) {
  try {
    const { userId } = auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
 
    const { title, content, maxLength = 150 } = await req.json();
    if (!title || !content)
      return new NextResponse("Missing fields", { status: 400 });
 
    // ensure db user exists (same logic as articles route)
    let dbUser = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!dbUser) {
      const clerkUser = await clerkClient.users.getUser(userId);
      const email =
        clerkUser.emailAddresses?.[0]?.emailAddress ??
        `no-email-${userId}@example.com`;
      const name =
        [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
        undefined;
      dbUser = await prisma.user.create({
        data: { clerkId: userId, email, name },
      });
    }
 
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(
      `Доорх нийтлэлийг ${maxLength} үгнээс хэтрэхгүйгээр хураангуйла:\n\n${content}`
    );
    const summary = result?.response?.text?.() ?? "";
 
    const article = await prisma.article.create({
      data: {
        title,
        content,
        summary,
        userId: dbUser.id,
      },
    });
 
    return NextResponse.json(article, { status: 201 });
  } catch (err) {
    console.error("SUMMARIZE API ERROR:", err);
    return new NextResponse("Server error", { status: 500 });
  }
}
 