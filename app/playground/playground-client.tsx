"use client";

import { Chat } from "@/components/chat";
import { User } from "@/lib/types";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const P5Wrapper = dynamic(() => import("@/components/p5wrapper"), { ssr: false });

type PlaygroundClientProps = {
    user: User;
};

export default function PlaygroundClient({ user }: PlaygroundClientProps) {
    const queryPrompt = useSearchParams().get("prompt") ?? "";
    const queryChatId = useSearchParams().get("chatId") ?? "";

    const [sketchCode, setSketchCode] = useState("");
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
    const containerRef = useRef<HTMLDivElement>(null);
    const [retry, setRetry] = useState(false);

    const handleUpdate = (code: string) => {
        setSketchCode(code);
    };

    const handleRetry = () => {
        setRetry(true);
    };

    const handleChatRetry = () => {
        setRetry(false);
    };

    console.log(retry);

    useEffect(() => {
        function updateDimensions() {
            if (containerRef.current) {
                const { width, height } = containerRef.current.getBoundingClientRect();
                setDimensions({ width: width - 50, height: height - 50 });
            }
        }

        updateDimensions();
        window.addEventListener("resize", updateDimensions);
        return () => {
            window.removeEventListener("resize", updateDimensions);
        };
    }, []);

    return (
        <div className="relative min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
            <div className="min-h-[calc(100vh-4.01rem)] absolute bottom-0 w-full bg-zinc-900 grid grid-cols-6">
                <div className="col-span-2 bg-zinc-800">
                    <Chat
                        updateSketchCode={handleUpdate}
                        retry={retry}
                        handleRetry={handleChatRetry}
                        queryPrompt={queryPrompt}
                        queryChatId={queryChatId}
                        user={user}
                    />
                </div>
                <div className="col-span-4" ref={containerRef}>
                    <P5Wrapper
                        sketchCode={sketchCode}
                        dimensions={dimensions}
                        handleRetry={handleRetry}
                    />
                </div>
            </div>
        </div>
    );
}