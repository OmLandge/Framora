import prisma from "@/lib/prisma";

export async function checkAndExpireSubscription(userId: string) {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
  });

  if (!subscription) return null;

  if (
    subscription.validUntil && 
    subscription.validUntil <= new Date() && 
    subscription.status === "active"
  ) {
    await prisma.subscription.update({
      where: { userId },
      data: {
        status: "expired",
        plan: "FREE",
        creditsRemaining: 50,
        monthlyCreditCap: 50,
      },
    });
    
    return { ...subscription, status: "expired", plan: "FREE" };
  }

  return subscription;
}
