import { Chat } from "@/components/chat";

export default function Playground() {
    return (
        <div className="relative min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        <div className="min-h-[calc(100vh-4.01rem)] absolute bottom-0 w-full bg-zinc-900 grid grid-cols-6">
            <div className="col-span-2 bg-zinc-800">
                <Chat />
            </div>
            <div className="col-span-4">
                preview
            </div>
        </div>
        </div>
    )
}