"use client";

import { Chat } from "@/components/chat";
import { User } from "@/lib/types";
import { Eye, MessageSquare } from "lucide-react";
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
    const [errorMessage, setErrorMessage] = useState("");
    const [activeView, setActiveView] = useState<"chat" | "preview">("chat");
    const [userTier, setUserTier] = useState<"FREE" | "PRO" | "MAX">("FREE");

    const handleUpdate = (code: string) => {
        setSketchCode(code);
    };

    const handleRetry = (errorMsg?: string) => {
        setRetry(true);
        setErrorMessage(errorMsg || "");
    };

    const handleChatRetry = () => {
        setRetry(false);
    };

    useEffect(() => {
        const fetchUserTier = async () => {
            const response = await fetch(`/api/payment/get-subscription`);
            const data = await response.json();
            if(data.subscription && data.subscription.status === "active"){
                setUserTier(data.subscription.plan);
            }
        };
        fetchUserTier();
    }, []);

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
    }, [activeView]);

    return (
        <div className="relative min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
            <div className="min-h-[calc(100vh-4.01rem)] absolute bottom-0 w-full bg-zinc-900 grid grid-cols-1 md:grid-cols-6">
                <div className={`${activeView === "preview" ? "hidden" : "block"} md:block md:col-span-2 bg-zinc-800`}>
                    <Chat
                        updateSketchCode={handleUpdate}
                        retry={retry}
                        handleRetry={handleChatRetry}
                        queryPrompt={queryPrompt}
                        queryChatId={queryChatId}
                        user={user}
                        errorMessage={errorMessage}
                    />
                </div>
                <div className={`${activeView === "chat" ? "hidden" : "block"} md:block md:col-span-4`} ref={containerRef}>
                    <P5Wrapper
                        sketchCode={sketchCode}
                        dimensions={dimensions}
                        handleRetry={handleRetry}
                        userTier={userTier}
                    />
                </div>
            </div>

            {/* Floating Mobile Navigation - Bottom Left */}
            <div className="md:hidden fixed bottom-6 left-8 z-50 flex rounded-lg overflow-hidden shadow-lg">
                <button
                    onClick={() => setActiveView("chat")}
                    className={`py-2 px-3 text-sm font-medium transition-all ${
                        activeView === "chat"
                            ? "bg-blue-500 text-white"
                            : "bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700"
                    }`}
                >
                    <MessageSquare size={15} />
                </button>
                <button
                    onClick={() => setActiveView("preview")}
                    className={`py-2 px-3 text-sm font-medium transition-all ${
                        activeView === "preview"
                            ? "bg-blue-500 text-white"
                            : "bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700"
                    }`}
                >
                    <Eye size={15} />
                </button>
            </div>
        </div>
    );
}