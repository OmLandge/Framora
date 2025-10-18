import { syncUser } from "@/lib/sync-user";
import { redirect } from "next/navigation";
import PlaygroundClient from "./playground-client";

export default async function PlaygroundPage() {
    const user = await syncUser();

    if (!user) {
        redirect('/sign-in');
    }

    return <PlaygroundClient user={user} />;
}