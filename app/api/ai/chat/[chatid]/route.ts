import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { syncUser } from "@/lib/sync-user";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ chatid: string }> }
) {
  // Await the params
  const { chatid } = await params;

  const user = await syncUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  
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