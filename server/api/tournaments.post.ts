import { prisma } from '../utils/prisma'
import { customAlphabet } from 'nanoid'

const generateCode = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 6)

interface CreateTournamentBody {
  name: string
  config: {
    players: string[]
    courts: number
    matchDuration: number
    timeMode: 'fixed_match' | 'fixed_total'
    totalTime: number
  }
  schedule: Array<{
    slot: number
    time: string
    court1: [string, string]
    court2: [string, string]
    resting: string[]
    round?: string
    balanced?: boolean
  }>
}

export default defineEventHandler(async (event) => {
  const body = await readBody<CreateTournamentBody>(event)

  if (!body.name || !body.config || !body.schedule) {
    throw createError({
      statusCode: 400,
      message: 'Missing required fields: name, config, schedule'
    })
  }

  let code = generateCode()
  let attempts = 0
  while (attempts < 10) {
    const existing = await prisma.tournament.findUnique({ where: { code } })
    if (!existing) break
    code = generateCode()
    attempts++
  }

  const tournament = await prisma.tournament.create({
    data: {
      code,
      name: body.name,
      config: JSON.stringify({
        ...body.config,
        isConfigured: true
      }),
      matchSlots: {
        create: body.schedule.map(slot => ({
          slot: slot.slot,
          time: slot.time,
          court1: JSON.stringify(slot.court1),
          court2: JSON.stringify(slot.court2),
          resting: JSON.stringify(slot.resting),
          round: slot.round || null,
          balanced: slot.balanced || false
        }))
      }
    },
    include: {
      matchSlots: true
    }
  })

  return {
    id: tournament.id,
    code: tournament.code,
    name: tournament.name
  }
})
