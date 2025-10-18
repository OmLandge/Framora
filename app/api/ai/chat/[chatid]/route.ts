import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ chatid: string }> }
) {
  // Await the params
  const { chatid } = await params;
  
  console.log("Fetching messages for chatId:", chatid);
  
  try {
    const messages = await prisma.message.findMany({
      where: {
        chatId: chatid,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}