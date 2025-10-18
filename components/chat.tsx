"use client";
import { Check, Loader2, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Message {
  content: string;
  role: "user" | "assistant";
}

interface DisplayMessage {
  role: "user" | "assistant";
  content?: string;
}

interface ChatProps {
  updateSketchCode: (code: string) => void;
  handleRetry: () => void;
  retry: boolean;
  queryPrompt: string;
}

export function Chat({ updateSketchCode, handleRetry, retry, queryPrompt }: ChatProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [displayMessages, setDisplayMessages] = useState<DisplayMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastProccessedPrompt, setLastProccessedPrompt] = useState("");
  const [chatId, setChatId] = useState("");
  const [createdChat, setCreatedChat] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [displayMessages]);

  const handleSend = async (retry: boolean = false) => {
    if (input.trim() === "" && !retry) return;

    console.log("retry", retry)

    let userMessage: Message = { content: input, role: "user" };
    if (retry){
      userMessage = { content: "There was error in previous attempt, please fix it", role: "user" };
    }
    const assistantPlaceholder: DisplayMessage = { role: "assistant", content: undefined }; // placeholder for loader

    // Add user message and assistant placeholder for loader
    setMessages((prev) => [...prev, userMessage]);
    setDisplayMessages((prev) => [...prev, userMessage, assistantPlaceholder]);
    setInput("");
    setLoading(true);

    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [...messages, userMessage],
      }),
    });

    if (!res.body) {
      console.error("No response body");
      return;
    }

    if (!res.ok) {
      console.error("Response not OK:", res.status, res.statusText);
      return;
    }

    const data = await res.json();
    const resMsg = JSON.parse(data.response);
    updateSketchCode(resMsg.sketch_code);

    setMessages((prev) => [...prev, { content: data.response, role: "assistant" }]);

    // Replace placeholder with actual assistant message content
    setDisplayMessages((prev) => {
      const newMessages = [...prev];
      const placeholderIndex = newMessages.findIndex(
        (msg) => msg.role === "assistant" && msg.content === undefined
      );
      if (placeholderIndex !== -1) {
        newMessages[placeholderIndex] = {
          role: "assistant",
          content: resMsg.chat_response,
        };
      } else {
        newMessages.push({ role: "assistant", content: resMsg.chat_response });
      }
      return newMessages;
    });

    setLoading(false);
  };

  useEffect(() => {
    if(retry){
      handleSend(retry);
      handleRetry();
    }
  }, [retry]);

  useEffect(() => {
    if(queryPrompt !== "" && queryPrompt !== lastProccessedPrompt){
      setInput(queryPrompt);
      setLastProccessedPrompt(queryPrompt);
    }
  }, [queryPrompt, lastProccessedPrompt]);

  useEffect(() => {
    if(input !== "" && input === lastProccessedPrompt){
      handleSend();
    }
  }, [input, lastProccessedPrompt]);

  useEffect(() => {
    // After processing the query prompt and storing chat in db update url to have chat id
    if(createdChat){
      if (window.history && window.history.replaceState) {
        const newUrl = `${window.location.origin}${window.location.pathname}?chatId=${chatId}`;
        window.history.replaceState(null, '', newUrl);
      }
    }
  }, [chatId]);

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-custom p-4 space-y-2">
        {displayMessages.map((message, idx) => {
          const isLoadingPlaceholder =
            loading && message.role === "assistant" && message.content === undefined;

          return (
            <div
              key={idx}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              } mb-4`}
            >
              <div
                className={`px-4 rounded max-w-[95%] mt-2 ${
                  message.role === "user"
                    ? "bg-zinc-600/50 backdrop-blur-sm border border-zinc-700 rounded-2xl p-2 shadow-2xl text-white"
                    : "text-white mt-2"
                }`}
              >
                {message.role === "assistant" && (
                  <p className="font-medium pb-2">Framora</p>
                )}
                {isLoadingPlaceholder ? (
                  <div>
                    <p className="text-sm text-zinc-400 flex items-center gap-1">
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </p>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{message.content}</div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>
      <div className="p-4">
        <div className="bg-zinc-600/50 backdrop-blur-sm border border-zinc-700 rounded-2xl p-4 shadow-2xl">
          <textarea
            placeholder="How can I animate this?"
            className="w-full bg-transparent text-white placeholder-zinc-500 outline-none text-lg scrollbar-none text-wrap resize-none"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (!e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }
            }}
          />

          <div className="flex items-center justify-end">
            <button
              onClick={() => handleSend()}
              className="flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-colors w-9 h-9 font-medium"
            >
              <Send className="w-4 h-4 -ml-0.5 -mb-0.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
