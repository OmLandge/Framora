"use client";
import { useEffect, useState } from 'react';
import { Sidebar, Gift, Gem } from 'lucide-react';
import Image from 'next/image';
import { Chat, User as usertype } from '@/lib/types';
import Link from 'next/link';


export default function HoverSidebar({ userDetails }: { userDetails: usertype | null }) {
  const [isOpen, setIsOpen] = useState(false);
  const [chats, setChats] = useState<Chat[]>();
  const [userTier, setUserTier] = useState("Free");

  useEffect(() => {
    if(!userDetails){
      return;
    }
    const fetchChats = async () => {
      const response = await fetch(`/api/ai/get-chats?userId=${userDetails.userId}`);
      const data = await response.json();
      setChats(data.chats);
    };
    fetchChats();
    const fetchUserTier = async () => {
      const response = await fetch(`/api/payment/get-subscription`);
      const data = await response.json();
      if(data.subscription && data.subscription.status === "active"){
        setUserTier(data.subscription.plan);
      }
    };
    fetchUserTier();
  }, [userDetails]);

    
  if(!userDetails){
    return null;
  }

  const user = {
    name: userDetails.firstName + " " + userDetails.lastName,
    email: userDetails.email,
    tier: userTier
  };

  return (
    <div className="relative bg-zinc-900">
      <div
        className="fixed bottom-6 left-6 z-50"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        <button className="bg-zinc-800 hover:bg-zinc-700 text-white p-3 rounded-full shadow-lg transition-all duration-200">
          <Sidebar size={20} />
        </button>

        <div
          className={`fixed top-0 left-0 h-full bg-zinc-900 border-r border-zinc-800 rounded-xl transition-transform duration-300 ease-in-out ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          style={{ width: '280px' }}
        >
          <div className="p-4 border-b border-zinc-800">
            <div className="flex items-center gap-1 text-white text-xl font-bold">
              <Image src="/logo.png" alt="Logo" width={120} height={120} className="invert" />
            </div>
          </div>

          <div className="overflow-y-auto h-[calc(100vh-8.22rem)] scrollbar-custom px-4 py-4">
            <h2 className="text-white font-semibold text-sm mb-3">
                Your Chats
            </h2>
            
            {chats && (() => {
                const groupedChats = chats.reduce((acc, chat) => {
                const dateKey = new Intl.DateTimeFormat("en-GB", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                }).format(new Date(chat.updatedAt.toString()));
                
                if (!acc[dateKey]) {
                    acc[dateKey] = [];
                }
                acc[dateKey].push(chat);
                return acc;
                }, {} as Record<string, Chat[]>);

                return Object.entries(groupedChats).map(([date, dateChats]) => (
                <div key={date} className="mb-6">
                    <h3 className="text-gray-500 text-xs font-medium mb-2">
                    {date}
                    </h3>
                    <div className="space-y-1">
                    {dateChats.map((chat) => (
                        <Link
                            href={`/playground?chatId=${chat.id}`}
                            key={chat.id}
                            className="text-gray-400 hover:text-white hover:bg-zinc-800 text-sm px-3 py-2 rounded-lg cursor-pointer transition-colors block"
                            >
                            {chat.title.length > 20 ? chat.title.substring(0, 20) + "..." : chat.title}
                        </Link>
                    ))}
                    </div>
                </div>
                ));
            })()}
            </div>

          <div className="absolute bottom-0 left-0 right-0 border-t border-zinc-800 bg-zinc-900 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-zinc-700 rounded-full flex items-center justify-center flex-shrink-0">
                <Image src={userDetails.imageUrl} alt="Logo" width={40} height={40} className='rounded-full' />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-medium truncate">
                  {user.name}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {user.tier === "FREE" ? <Gift size={12} className="text-yellow-500/60" /> : <Gem size={12} className="text-yellow-500" />}
                  <span className="text-gray-400 text-xs">{user.tier} Plan</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 transition-opacity duration-300" />
      )}
    </div>
  );
}