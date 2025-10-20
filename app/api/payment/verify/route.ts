import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { PLAN_CONFIG } from "@/lib/plans";

export async function POST(request: NextRequest) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userId,
      plan,
      billingInterval,
    } = await request.json();

    // Verify signature
    const secret = process.env.RAZORPAY_KEY_SECRET!;
    const generatedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 400 }
      );
    }

    // Calculate validity period
    const now = new Date();
    const validUntil = new Date(now);
    if (billingInterval === "MONTHLY") {
      validUntil.setMonth(validUntil.getMonth() + 1);
    } else {
      validUntil.setFullYear(validUntil.getFullYear() + 1);
    }

    const credits = PLAN_CONFIG[plan as keyof typeof PLAN_CONFIG].credits;

    // Update subscription
    await prisma.subscription.upsert({
      where: { userId },
      update: {
        plan,
        billingInterval,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        status: "active",
        creditsRemaining: credits,
        monthlyCreditCap: credits,
        lastResetAt: now,
        validFrom: now,
        validUntil,
      },
      create: {
        userId,
        plan,
        billingInterval,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        status: "active",
        creditsRemaining: credits,
        monthlyCreditCap: credits,
        lastResetAt: now,
        validFrom: now,
        validUntil,
      },
    });

    return NextResponse.json({ success: true, message: "Payment verified" });
  } catch (error: any) {
    console.error("Verification error:", error);
    return NextResponse.json(
      { error: "Verification failed", details: error.message },
      { status: 500 }
    );
  }
}
