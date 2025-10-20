import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { syncUser } from "@/lib/sync-user";
import { checkAndExpireSubscription } from "@/lib/checkSubscription";

export async function GET(request: NextRequest) {
  try {
    const user = await syncUser();
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 401 }
      );
    }

    const subscription = await checkAndExpireSubscription(user.userId);
    if (!subscription) {
      return NextResponse.json(
        { error: "Subscription not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ subscription });
 }
 catch (error: any) {
    console.error("Get subscription error:", error);
    return NextResponse.json(
      { error: "Get subscription failed", details: error.message },
      { status: 500 }
    );
  }
}
