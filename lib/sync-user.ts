import { currentUser } from '@clerk/nextjs/server'
import prisma from '@/lib/prisma' // Adjust path to your prisma singleton

export async function syncUser() {
  const clerkUser = await currentUser()

  if (!clerkUser) {
    return null
  }

  // Always upsert to keep data in sync
  const user = await prisma.user.upsert({
    where: { userId: clerkUser.id },
    update: {
      firstName: clerkUser.firstName || '',
      lastName: clerkUser.lastName || '',
      email: clerkUser.emailAddresses[0]?.emailAddress || '',
      imageUrl: clerkUser.imageUrl || '',
    },
    create: {
      userId: clerkUser.id,
      firstName: clerkUser.firstName || '',
      lastName: clerkUser.lastName || '',
      email: clerkUser.emailAddresses[0]?.emailAddress || '',
      imageUrl: clerkUser.imageUrl || '',
    },
  })

  return user
}

// Alternative: Ensure user exists and return their data
export async function ensureUser() {
  const clerkUser = await currentUser()

  if (!clerkUser) {
    throw new Error('Unauthorized')
  }

  const user = await prisma.user.upsert({
    where: { userId: clerkUser.id },
    update: {
      firstName: clerkUser.firstName || '',
      lastName: clerkUser.lastName || '',
      email: clerkUser.emailAddresses[0]?.emailAddress || '',
      imageUrl: clerkUser.imageUrl || '',
    },
    create: {
      userId: clerkUser.id,
      firstName: clerkUser.firstName || '',
      lastName: clerkUser.lastName || '',
      email: clerkUser.emailAddresses[0]?.emailAddress || '',
      imageUrl: clerkUser.imageUrl || '',
    },
  })

  return user
}