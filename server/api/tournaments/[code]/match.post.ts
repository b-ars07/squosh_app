import { prisma } from '../../../utils/prisma'
import { emitToTournament } from '../../../utils/socket'

interface AddMatchBody {
  slot: number
  time: string
  court1: [string, string]
  court2: [string, string]
  resting: string[]
}

export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code')
  const body = await readBody<AddMatchBody>(event)

  if (!code) {
    throw createError({
      statusCode: 400,
      message: 'Tournament code is required'
    })
  }

  const tournament = await prisma.tournament.findUnique({
    where: { code: code.toUpperCase() }
  })

  if (!tournament) {
    throw createError({
      statusCode: 404,
      message: 'Tournament not found'
    })
  }

  const matchSlot = await prisma.matchSlot.create({
    data: {
      tournamentId: tournament.id,
      slot: body.slot,
      time: body.time,
      court1: JSON.stringify(body.court1),
      court2: JSON.stringify(body.court2),
      resting: JSON.stringify(body.resting),
      balanced: true
    }
  })

  const matchData = {
    slot: matchSlot.slot,
    time: matchSlot.time,
    court1: body.court1,
    court2: body.court2,
    resting: body.resting,
    balanced: true
  }

  emitToTournament(code!, 'match:added', matchData)

  return matchData
})
