import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    
    // Find all active subscriptions
    const subscriptions = await prisma.subscription.findMany({
      where: {
        status: "active",
      },
    });

    let resetCount = 0;
    let expiredCount = 0;

    for (const sub of subscriptions) {
      // Check if subscription expired
      if (sub.validUntil && sub.validUntil <= now) {
        await prisma.subscription.update({
          where: { id: sub.id },
          data: {
            status: "expired",
            plan: "FREE",
            creditsRemaining: 50,
            monthlyCreditCap: 50,
          },
        });
        expiredCount++;
        continue;
      }

      // Check if it's time to reset credits
      if (sub.lastResetAt) {
        const nextResetDate = new Date(sub.lastResetAt);
        
        // Add 1 month to last reset date
        nextResetDate.setMonth(nextResetDate.getMonth() + 1);
        
        // If next reset date has passed, reset credits
        if (now >= nextResetDate) {
          await prisma.subscription.update({
            where: { id: sub.id },
            data: {
              creditsRemaining: sub.monthlyCreditCap,
              lastResetAt: now,
            },
          });
          resetCount++;
        }
      } else {
        // First time reset (shouldn't happen, but handle it)
        await prisma.subscription.update({
          where: { id: sub.id },
          data: {
            creditsRemaining: sub.monthlyCreditCap,
            lastResetAt: now,
          },
        });
        resetCount++;
      }
    }

    return NextResponse.json({
      success: true,
      resetCount,
      expiredCount,
      message: `Reset ${resetCount} subscriptions, expired ${expiredCount}`,
    });
  } catch (error: any) {
    console.error("Cron error:", error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
