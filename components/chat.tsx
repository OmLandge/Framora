"use client";
import { Check, Loader2, Send } from "lucide-react";
import { useState } from "react";

interface Message {
  content: string;
  role: "user" | "assistant";
}

interface DisplayMessage {
  role: "user" | "assistant" | "system";
  content?: string;
  file?: string;
  conversationTurn?: number; // Track which conversation turn this belongs to
  isLoading?: boolean; // Add loading state for files
}

function refineMessages(
  prev: DisplayMessage[],
  parsed: { assistantMessage?: string; artifacts?: any[] },
  currentTurn: number
): DisplayMessage[] {
  const updated = [...prev];

  // Handle assistant text streaming
  if (parsed.assistantMessage) {
    const lastIdx = updated.findLastIndex(
      (m) => m.role === "assistant" && !m.file && m.conversationTurn === currentTurn
    );

    if (lastIdx >= 0) {
      updated[lastIdx].content = parsed.assistantMessage;
    } else {
      updated.push({ 
        role: "assistant", 
        content: parsed.assistantMessage,
        conversationTurn: currentTurn
      });
    }
  }

  // Handle files (artifacts)
  if (parsed.artifacts) {
    parsed.artifacts.forEach((artifact) => {
      Object.entries(artifact.actions).forEach(([file, code]) => {
        // Skip the special loading placeholder
        if (file === '__loading__') return;
        
        // Find existing file message for this conversation turn
        const existingFileIdx = updated.findIndex(
          (m) => m.file === file && m.conversationTurn === currentTurn
        );
        
        if (existingFileIdx >= 0) {
          // Update existing file message with content and remove loading state
          updated[existingFileIdx] = {
            ...updated[existingFileIdx],
            content: code as string,
            isLoading: false
          };
        } else if (code) {
          // Only add new file message if we have actual content
          updated.push({ 
            role: "assistant", 
            file, 
            content: code as string,
            conversationTurn: currentTurn,
            isLoading: false
          });
        }
      });
    });
  }

  return updated;
}

// Function to add loading file placeholders
function addLoadingFiles(
  displayMessages: DisplayMessage[],
  fileNames: string[],
  currentTurn: number
): DisplayMessage[] {
  const updated = [...displayMessages];
  
  fileNames.forEach(fileName => {
    // Skip special placeholder
    if (fileName === '__loading__') return;
    
    // Only add if it doesn't already exist for this turn
    if (!updated.some(m => m.file === fileName && m.conversationTurn === currentTurn)) {
      updated.push({
        role: "assistant",
        file: fileName,
        conversationTurn: currentTurn,
        isLoading: true
      });
    }
  });
  
  return updated;
}

export function Chat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [displayMessages, setDisplayMessages] = useState<DisplayMessage[]>([]);
  const [files, setFiles] = useState<Record<string, string>>({});
  const [conversationTurn, setConversationTurn] = useState(0);

  const handleSend = async () => {
    if (input.trim() === "") return;

    const currentTurnNumber = conversationTurn + 1;
    setConversationTurn(currentTurnNumber);

    const userMessage: Message = { content: input, role: "user" };
    setMessages((prev) => [...prev, userMessage]);
    setDisplayMessages((prev) => [...prev, userMessage]);
    setInput("");

    const res = await fetch("/api/ai", {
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

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let done = false;
    let hasAddedLoadingFiles = false;
    let hasShownGeneralLoading = false;

    while (!done) {
      try {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;

      } catch (error) {
        console.error("Error reading stream:", error);
        break;
      }
    }

    setDisplayMessages((prev) => [
      ...prev,
      { role: "system", content: "Done with Generation ✓" },
    ]);
  };

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-custom p-4 space-y-2">
        {displayMessages.map((message, idx) => (
          <div
            key={idx}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            } mb-4`}
          >
            <div
              className={`py-2 px-4 rounded max-w-[95%] ${
                message.role === "user"
                  ? "bg-zinc-600/50 backdrop-blur-sm border border-zinc-700 rounded-2xl p-6 shadow-2xl text-white"
                  : message.role === "system"
                  ? "text-white mt-4"
                  : ""
              }`}
            >
              {/* Show Codium header for assistant messages with text content - find first message of each turn */}
              {message.role === "assistant" &&
                !message.file &&
                message.content &&
                displayMessages.findIndex(
                  (m) => m.role === "assistant" && 
                  !m.file && 
                  m.conversationTurn === message.conversationTurn
                ) === idx && (
                  <p className="font-bold pb-2">Codium</p>
                )}
              {message.file ? (
                <div>
                  <p className="font-mono text-sm text-zinc-400 -mb-5 flex items-center gap-1">
                    {message.isLoading ? (
                      <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4 text-green-400" />
                    )} 
                    {message.file}
                    {message.isLoading && (
                      <span className="text-blue-400 ml-1">Generating...</span>
                    )}
                  </p>
                </div>
              ) : (
                <div className="whitespace-pre-wrap">{message.content}</div>
              )}
            </div>
          </div>
        ))}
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
                <button onClick={handleSend} className="flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-colors w-9 h-9 font-medium">
                  <Send className="w-4 h-4 -ml-0.5 -mb-0.5" />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
}