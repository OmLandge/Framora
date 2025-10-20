"use client";
import { Loader2, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { User } from "@/lib/types";
import NextImage from "next/image";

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
  queryChatId: string;
  user: User;
}

interface Credit{
  creditsRemaining: number;
  lastResetAt: Date;
}

const createChat = async (title: string, user: User) => {
    if (!user) {
        return null;
    }

    const res = await fetch("/api/ai/create-chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            title,
            userId: user.userId,
        }),
    });

    if (!res.ok) {
        return null;
    }

    const data = await res.json();
    return data.chatId;
}

const getChat = async (chatId: string, user: User) => {
    if (!user) {
      return null;
    }
    const res = await fetch(`/api/ai/chat/${chatId}`);
    if (!res.ok) {
        return null;
    }
    const data = await res.json();
    return data;
}

const saveMessage = async (chatId: string, role: "user" | "assistant", content: string, sketchCode: string, user: User) => {
  if (!user) {
    return false;
  }
  try {
    const res = await fetch("/api/ai/set-messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chatId,
        role,
        content,
        sketchCode
      }),
    });

    if (!res.ok) {
      console.error("Failed to save message");
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error saving message:", error);
    return false;
  }
};


export function Chat({ updateSketchCode, handleRetry, retry, queryPrompt, queryChatId, user }: ChatProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [displayMessages, setDisplayMessages] = useState<DisplayMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastProccessedPrompt, setLastProccessedPrompt] = useState("");
  const [chatId, setChatId] = useState<string | null>(null);
  const [createdChat, setCreatedChat] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [credits, setCredits] = useState<Credit>();

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [displayMessages]);

  useEffect(() => {
    const fetchCredits = async () => {
      const res = await fetch("/api/payment/get-credits");
      if (!res.ok) {
        toast.error("Failed to fetch credits");
        return;
      }
      const data = await res.json();
      setCredits(data);
    };
    fetchCredits();
  }, []);

  const handleSend = async (isRetry: boolean = false, existingChatId?: string) => {
    if (input.trim() === "" && !isRetry) return;

    const currentChatId = existingChatId || chatId;

    let userMessage: Message = { content: input, role: "user" };
    if (isRetry){
      userMessage = { content: "There was an error in the previous attempt, please fix it", role: "user" };
    }
    const assistantPlaceholder: DisplayMessage = { role: "assistant", content: undefined };

    setMessages((prev) => [...prev, userMessage]);
    setDisplayMessages((prev) => [...prev, userMessage, assistantPlaceholder]);
    setInput("");
    setLoading(true);

    if(currentChatId){
      saveMessage(currentChatId, "user", userMessage.content, "", user).then((res) => {
        if(!res){
          toast.warning("Failed to save user message.")
          return;
        }
      });
    } else {
      console.log("No chatId available, skipping save");
    }

    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [...messages, userMessage],
      }),
    });

    setCredits((prev) => prev ? { ...prev, creditsRemaining: prev.creditsRemaining - 1 } : prev);

    if (!res.body) {
      console.error("No response body");
      setLoading(false);
      return;
    }

    if (!res.ok) {
      console.error("Response not OK:", res.status, res.statusText);
      setLoading(false);
      return;
    }

    const data = await res.json();
    const resMsg = JSON.parse(data.response);
    updateSketchCode(resMsg.sketch_code);

    setMessages((prev) => [...prev, { content: data.response, role: "assistant" }]);

    if(currentChatId){
      saveMessage(currentChatId, "assistant", data.response, resMsg.sketch_code, user).then((res) => {
        if(!res){
          toast.warning("Failed to save assistant message.")
          return;
        }
      });
    } else {
      console.log("No chatId available, skipping save");
    }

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
    if(queryChatId && queryChatId !== "" && user){
      setLoadingChat(true);
      setChatId(queryChatId);
      
      getChat(queryChatId, user).then((data) => {
        if(!data){
          toast.error("Failed to load chat.");
          setLoadingChat(false);
          return;
        }

        if(data.messages && data.messages.length > 0){
          const loadedMessages: Message[] = [];
          const loadedDisplayMessages: DisplayMessage[] = [];

          data.messages.forEach((msg: any) => {
            loadedMessages.push({
              content: msg.content,
              role: msg.role as "user" | "assistant"
            });

            if(msg.role === "assistant"){
              try {
                const parsedContent = JSON.parse(msg.content);
                loadedDisplayMessages.push({
                  role: "assistant",
                  content: parsedContent.chat_response || msg.content
                });
                
                if(parsedContent.sketch_code){
                  updateSketchCode(parsedContent.sketch_code);
                }
              } catch (e) {
                loadedDisplayMessages.push({
                  role: "assistant",
                  content: msg.content
                });
              }
            } else {
              loadedDisplayMessages.push({
                role: "user",
                content: msg.content
              });
            }
          });

          setMessages(loadedMessages);
          setDisplayMessages(loadedDisplayMessages);
          toast.success("Chat loaded successfully.");
        }

        setLoadingChat(false);
      }).catch((error) => {
        console.error("Error loading chat:", error);
        toast.error("Failed to load chat.");
        setLoadingChat(false);
      });
    }
  }, [queryChatId, user]);

  useEffect(() => {
    if(retry && chatId){
      handleSend(true, chatId);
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
    if(input !== "" && input === lastProccessedPrompt && !queryChatId){
      createChat(input, user).then((id) => {
        if(!id){
          toast.warning("Failed to create chat.")
          return;
        }
        setChatId(id);
        setCreatedChat(true);
        toast.success("Chat created successfully.");
        
        handleSend(false, id);
      });
    }
  }, [input, lastProccessedPrompt]);

  useEffect(() => {
    if(createdChat && chatId){
      if (window.history && window.history.replaceState) {
        const newUrl = `${window.location.origin}${window.location.pathname}?chatId=${chatId}`;
        window.history.replaceState(null, '', newUrl);
      }
    }
  }, [createdChat, chatId]);

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col">
      <div className="flex-1 overflow-y-auto scrollbar-custom p-4 space-y-2">
        {loadingChat ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-2" />
              <p className="text-zinc-400">Loading chat...</p>
            </div>
          </div>
        ) : (
          <>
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
                        : "text-zinc-400 mt-2"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <div className="flex items-center gap-2 mb-2">
                        <NextImage src="/logo.png" alt="Framora" width={80} height={80} className="invert" />
                      </div>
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
          </>
        )}
      </div>
      <div className="p-4">
        <div className="bg-zinc-600/50 backdrop-blur-sm border border-zinc-700 rounded-2xl p-4 shadow-2xl relative">
          <div className="text-zinc-400 text-xs lg:text-sm mb-2 bg-zinc-900 rounded-lg rounded-b-none absolute -top-8.5 lg:-top-9.5 right-1/2 translate-x-1/2 py-2 px-4 w-[calc(100%-40px)] flex items-center justify-between z-10">
            <p>Credits Left: {credits?.creditsRemaining}</p> <p>Reset At: {credits?.lastResetAt ? new Date(new Date(credits.lastResetAt).setMonth(new Date(credits.lastResetAt).getMonth() + 1)).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }) : ""}</p>
          </div>
          <textarea
            placeholder="How can I animate this?"
            className="w-full bg-transparent text-white placeholder-zinc-500 outline-none text-lg scrollbar-none text-wrap resize-none"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (!e.shiftKey) {
                  e.preventDefault();
                  if(chatId){
                    handleSend(false, chatId);
                  } else {
                    createChat(input, user).then((id) => {
                      if(!id){
                        toast.warning("Failed to create chat.")
                        return;
                      }
                      setChatId(id);
                      setCreatedChat(true);
                      toast.success("Chat created successfully.");
                      
                      handleSend(false, id);
                    });
                  }
                }
              }
            }}
            disabled={loadingChat}
          />

          <div className="flex items-center justify-end">
            <button
              onClick={() => {
                if(chatId){
                  handleSend(false, chatId);
                } else {
                  createChat(input, user).then((id) => {
                    if(!id){
                      toast.warning("Failed to create chat.")
                      return;
                    }
                    setChatId(id);
                    setCreatedChat(true);
                    toast.success("Chat created successfully.");
                    
                    handleSend(false, id);
                  });
                }
              }}
              disabled={loadingChat || loading}
              className="flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-colors w-9 h-9 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4 -ml-0.5 -mb-0.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}