import { generate } from "@/app/helper/generate";
import { NextResponse } from "next/server";
import { syncUser } from "@/lib/sync-user";
import { deductCredit } from "@/lib/credits";
import { checkAndExpireSubscription } from "@/lib/checkSubscription";

export async function POST(request: Request) {
    const user = await syncUser();
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const credits = await deductCredit(user.userId);
    if (credits < 0) {
        return NextResponse.json({ error: "Insufficient credits" }, { status: 400 });
    }

    let model = "openai/gpt-4.1-nano";
    const subscription = await checkAndExpireSubscription(user.userId);
    if (subscription && subscription.status === "active" && subscription.plan !== "FREE") {
        model = "openai/gpt-4.1";
    }

    const { messages } = await request.json();
    const response = await generate(messages, model);
    return NextResponse.json({ response });
}