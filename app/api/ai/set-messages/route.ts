import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { chatId, role, content, sketchCode } = await req.json();
    
    if (!chatId || !role || !content) {
      return NextResponse.json(
        { error: "Missing required fields" }, 
        { status: 400 }
      );
    }

    const message = await prisma.message.create({
      data: {
        chatId,
        role,
        content,
        sketchCode,
      }, 
    });

    return NextResponse.json({ message });
  } catch (error) {
    console.error("Error saving message:", error);
    return NextResponse.json(
      { error: "Failed to save message" }, 
      { status: 500 }
    );
  }
}