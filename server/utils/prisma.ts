import { PrismaClient } from '@prisma/client'

declare global {
  var __prisma: PrismaClient | undefined
}

if (!globalThis.__prisma) {
  globalThis.__prisma = new PrismaClient()
}

export const prisma = globalThis.__prisma
