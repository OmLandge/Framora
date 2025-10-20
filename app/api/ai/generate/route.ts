import { generate } from "@/app/helper/generate";
import { NextResponse } from "next/server";
import { syncUser } from "@/lib/sync-user";

export async function POST(request: Request) {
    const user = await syncUser();
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { messages } = await request.json();
    console.log("messages", messages);
    const response = await generate(messages);
    return NextResponse.json({ response });
}