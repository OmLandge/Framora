"use client";
import { useEffect, useState } from "react"
import { ArrowRight } from "lucide-react"
import { useRouter } from "next/navigation";
import Image from "next/image";
import { SignInButton, SignUpButton } from "@clerk/nextjs";

export function HeroSection({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [prompt, setPrompt] = useState("")
  const [authModal, setAuthModal] = useState(false)

  const recommendedPrompts = [
  "Explain the Pythagorean theorem visually",
  "Show a triangle rotating around a point",
  "Illustrate the quadratic formula step by step",
  "Explain sorting algorithms with animation",
];

  const router = useRouter();
  const handleGenerate = () => {
    if (isLoggedIn) {
      router.push(`/playground?prompt=${encodeURIComponent(prompt)}`);
    } else {
      setAuthModal(true)
    }
  }

  console.log("authModal: ", authModal);

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4">
      {/* Animated Wave Background */}
      <div className="absolute inset-0 overflow-hidden">
        <svg className="absolute bottom-0 w-full h-96 opacity-40" viewBox="0 0 1200 400" preserveAspectRatio="none">
          <defs>
            <linearGradient id="waveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.8" />
            </linearGradient>
          </defs>
          <path
            d="M0,200 Q300,100 600,200 T1200,200 L1200,400 L0,400 Z"
            fill="url(#waveGradient)"
            className="animate-pulse"
          />
          <path
            d="M0,250 Q300,150 600,250 T1200,250 L1200,400 L0,400 Z"
            fill="#ffffff"
            opacity="0.1"
            className="animate-pulse"
            style={{ animationDelay: "0.5s" }}
          />
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-3xl mx-auto text-center">
        {/* Badge */}
        <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-700 bg-slate-900/50 backdrop-blur-sm">
          <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
          </svg>
          <span className="text-sm text-slate-300">Introducing Framora</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-5xl md:text-6xl font-bold mb-4 text-white leading-tight md:whitespace-nowrap">
          Imagine. <span className="italic text-blue-400">Describe.</span> Animate.
        </h1>

        {/* Subheading */}
        <p className="text-lg md:text-xl text-slate-400 mb-12">From concept to animation, your ideas come alive instantly.</p>

        {/* Input Section */}
        <div className="mb-8">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 shadow-2xl">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (!e.shiftKey) {
                  e.preventDefault();
                  handleGenerate();
                }
              }
              }}
              placeholder="Explain a math or science concept... (e.g., 'Show a triangle rotating')"
              className="w-full bg-transparent text-white placeholder-slate-500 outline-none text-lg mb-6 text-wrap"
            />

            <div className="flex items-center justify-end">
              <button
                onClick={handleGenerate}
                disabled={prompt.trim() === ""}
                className="flex items-center gap-2 px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                Generate
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <span className="text-sm text-slate-400">Try:</span>
          {recommendedPrompts.map((prompt, index) => (
            <button
              key={index}
              onClick={() => setPrompt(prompt)}
              className="px-3 py-2 text-sm text-slate-300 rounded-lg border border-slate-700 hover:border-slate-600 hover:bg-slate-800/50 transition-colors"
            >
              {prompt}
            </button>
          ))}
          <AuthModal authModal={authModal} />
        </div>
      </div>
    </div>
  )
}

export default function AuthModal({ authModal }: { authModal: boolean }) {
  const [isOpen, setIsOpen] = useState(authModal);
  useEffect(() => {
    setIsOpen(authModal);
  }, [authModal]);
  return (
    <div className="">
      {/* Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          {/* Modal Container */}
          <div className="bg-gray-900 rounded-2xl w-full max-w-md relative animate-fade-in">
            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors"
              aria-label="Close modal"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            <div className="p-12">
              <div className="text-center flex justify-center mb-8">
                <Image src="/logo.png" alt="Logo" width={200} height={200} className="invert" />
              </div>

              <p className="text-gray-300 text-center mb-8 text-base leading-relaxed">
                To use Framora you must log into an existing account or sign up for a new one
              </p>

              <div className="space-y-3 mb-8">
                <SignInButton>
                  <button className="w-full bg-gray-800 hover:bg-gray-700 text-white py-4 px-6 rounded-lg transition-colors flex items-center justify-center gap-3 group">
                      Sign In
                  </button>
                </SignInButton>
                <SignUpButton>
                  <button className="w-full bg-gray-800 hover:bg-gray-700 text-white py-4 px-6 rounded-lg transition-colors flex items-center justify-center gap-3 group">
                      Sign Up
                  </button>
                </SignUpButton>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}
