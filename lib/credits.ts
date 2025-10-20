import prisma from "@/lib/prisma";
import { checkAndExpireSubscription } from "./checkSubscription";

export async function deductCredit(userId: string, amount: number = 1) {
  // Check expiry first
  const subscription = await checkAndExpireSubscription(userId);

  if (!subscription || subscription.creditsRemaining < amount) {
    throw new Error("Insufficient credits");
  }

  const updated = await prisma.subscription.update({
    where: { userId },
    data: {
      creditsRemaining: subscription.creditsRemaining - amount,
    },
  });

  return updated.creditsRemaining;
}
