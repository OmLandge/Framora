import { syncUser } from '@/lib/sync-user'
import prisma from '@/lib/prisma'

export async function POST(req: Request) {
  const user = await syncUser()
  
  if (!user) {
    return new Response('Unauthorized', { status: 401 })
  }

  const { title } = await req.json()
  
  const chat = await prisma.chat.create({
    data: {
      userId: user.userId,
      title,
    },
  })

  return Response.json(chat.id)
}