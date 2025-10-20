import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    
    const subscriptions = await prisma.subscription.findMany({
      where: {
        status: "active",
      },
    });

    let resetCount = 0;
    let expiredCount = 0;

    for (const sub of subscriptions) {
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

      if (sub.lastResetAt) {
        const nextResetDate = new Date(sub.lastResetAt);
        
        nextResetDate.setMonth(nextResetDate.getMonth() + 1);
        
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
