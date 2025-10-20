import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { syncUser } from "@/lib/sync-user";

export async function POST(req: NextRequest) {
  const user = await syncUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { title, userId } = await req.json();
    
    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    const chat = await prisma.chat.create({
      data: {
        userId,
        title,
      },
    });

    return NextResponse.json({ chatId: chat.id });
  } catch (error) {
    console.error("Error creating chat:", error);
    return NextResponse.json({ error: "Failed to create chat" }, { status: 500 });
  }
}