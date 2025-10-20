import { NextRequest, NextResponse } from "next/server";
import { syncUser } from "@/lib/sync-user";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const user = await syncUser();
        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 401 }
            );
        }

        const credits = await prisma.subscription.findUnique({
            where: { userId: user.userId },
            select: {
                creditsRemaining: true,
                lastResetAt: true,
            },
        });

        if (!credits) {
            return NextResponse.json(
                { error: "Subscription not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({ creditsRemaining: credits.creditsRemaining, lastResetAt: credits.lastResetAt });
    } catch (error: any) {
        console.error("Get subscription error:", error);
        return NextResponse.json(
            { error: "Get subscription failed", details: error.message },
            { status: 500 }
        );
    }
}