import { HeroSection } from "@/components/hero-section"
import { syncUser } from "@/lib/sync-user"
import HoverSidebar from "@/components/sidebar"

export default async function Home() {
    const user = await syncUser();
    let isLoggedIn = false;
    if (user) {
        isLoggedIn = true;
    }
        
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <HeroSection isLoggedIn={isLoggedIn} />
      <HoverSidebar userDetails={user} />
    </main>
  )
}
