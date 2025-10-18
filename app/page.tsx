import { HeroSection } from "@/components/hero-section"
import { syncUser } from "@/lib/sync-user"

export default function Home() {
    syncUser();
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <HeroSection />
    </main>
  )
}
