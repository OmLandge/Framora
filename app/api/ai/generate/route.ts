import { generate } from "@/app/helper/generate";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    const { messages } = await request.json();
    console.log("messages", messages);
    const response = await generate(messages);
    return NextResponse.json({ response });
}