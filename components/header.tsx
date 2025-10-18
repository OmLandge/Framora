"use client"

import { SignedIn, SignedOut, SignInButton, SignOutButton, SignUpButton, UserButton } from "@clerk/nextjs"
import Image from "next/image"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter();

  return (
    <header className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm fixed w-full top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer" onClick={() => router.push("/")}>
            <Image src="/logo.png" alt="Logo" width={120} height={120} className="invert" />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden sm:flex items-center gap-4">
             <SignedOut>
              <SignInButton>
                <button className="px-3 xs:px-4 py-1 bg-zinc-700 hover:bg-zinc-600 text-white text-sm lg:text-sm rounded-md transition-colors font-medium cursor-pointer">
                  Sign In
                </button>
              </SignInButton>
              <SignUpButton>
                <button className="px-3 xs:px-4 py-1 bg-blue-500 hover:bg-blue-600 text-white text-sm lg:text-sm rounded-md transition-colors font-medium cursor-pointer">
                  Get Started
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <Link href="/upgrade" className="text-xs lg:text-sm text-slate-300 hover:text-white transition-colors">
                Upgrade
              </Link>
              <UserButton />
            </SignedIn> 
          </nav>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="sm:hidden text-white p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
              />
            </svg>
          </button>
        </div>

        {isOpen && (
          <nav className="sm:hidden pb-4 space-y-3">
            <SignedOut>
              <div className="flex items-center justify-end gap-2">
                <SignInButton>
                  <button className="w-full px-4 py-2 bg-zinc-700/50 hover:bg-zinc-600 text-white rounded-lg transition-colors font-medium">
                    Sign In
                  </button>
                </SignInButton>
                <SignUpButton>
                  <button className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium">
                    Sign up
                  </button>
                </SignUpButton>
              </div>
            </SignedOut>
            <SignedIn>
              <div className="flex items-center justify-center gap-2">
                <div className="w-full">
                  <Link href="/upgrade" className="block w-full">
                    <button className="w-full px-4 py-2 bg-zinc-700/50 hover:bg-zinc-600 text-white rounded-lg transition-colors font-medium">Upgrade</button>
                  </Link>
                </div>
                <SignOutButton>
                  <button className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium">
                    Sign out
                  </button>
                </SignOutButton>
              </div>
            </SignedIn>
          </nav>
        )}
      </div>
    </header>
  )
}
