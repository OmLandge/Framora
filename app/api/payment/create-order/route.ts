import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { calculatePrice, PLAN_CONFIG } from "@/lib/plans";

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(request: NextRequest) {
  try {
    const { userId, plan, billingInterval } = await request.json();

    if (!userId || !plan || !billingInterval) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }
    
    if (!PLAN_CONFIG[plan as keyof typeof PLAN_CONFIG]) {
      return NextResponse.json(
        { error: "Invalid plan" },
        { status: 400 }
      );
    }

    if(billingInterval !== "MONTHLY" && billingInterval !== "YEARLY") {
      return NextResponse.json(
        { error: "Invalid billing interval" },
        { status: 400 }
      );
    }

    const amount = calculatePrice(plan, billingInterval);

    
    if (amount === 0) {
      return NextResponse.json(
        { error: "Free plan does not require payment" },
        { status: 400 }
      );
    }

    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: `order_${userId.substring(0, 10)}_${Date.now()}`,
      notes: {
        userId,
        plan,
        billingInterval,
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (error: any) {
    console.error("Order creation error:", error);
    return NextResponse.json(
      { error: "Failed to create order", details: error.message },
      { status: 500 }
    );
  }
}
