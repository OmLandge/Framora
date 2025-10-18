import PricingPage from "@/components/pricing";
import { syncUser } from "@/lib/sync-user";

export default async function Upgrade() {
    const user = await syncUser();
    return (
        <div className="max-h-screen overflow-y-auto scrollbar-custom">
            <PricingPage user={user} />
        </div>
    )
}