import { currentUser } from '@clerk/nextjs/server'
import prisma from '@/lib/prisma'

export async function syncUser() {
  const clerkUser = await currentUser()

  if (!clerkUser) {
    return null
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

  const subscription = await prisma.subscription.findUnique({
    where: { userId: user.userId },
  })

  if(!subscription){
    await prisma.subscription.create({
      data: {
        userId: user.userId,
        lastResetAt: new Date(),
      },
    })
  }

  return user
}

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