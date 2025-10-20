import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { syncUser } from "@/lib/sync-user";

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get("userId");

  const user = await syncUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!userId) {
    return NextResponse.json(
      { error: "User ID is required" },
      { status: 400 }
    );
  }

  console.log(userId);

  try {
    const chats = await prisma.chat.findMany({
      where: {
        userId: userId,
      },
      select: {
        id: true,
        title: true,
        updatedAt: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    console.log(chats);

    return NextResponse.json({ chats });
  } catch (error) {
    console.error("Error fetching chats:", error);
    return NextResponse.json(
      { error: "Failed to fetch chats" },
      { status: 500 }
    );
  }
}