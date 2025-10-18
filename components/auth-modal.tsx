"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { SignInButton, SignUpButton } from "@clerk/nextjs";

export default function AuthModal({ authModal, handleAuthModal }: { authModal: boolean, handleAuthModal: (value: boolean) => void }) {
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
              onClick={() => handleAuthModal(false)}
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
