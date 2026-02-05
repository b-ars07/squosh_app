import { prisma } from '../../../utils/prisma'
import { emitToTournament } from '../../../utils/socket'

interface DeleteResultBody {
  slot: number
  court: 'court1' | 'court2'
}

export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code')
  const body = await readBody<DeleteResultBody>(event)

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

  await prisma.matchResult.deleteMany({
    where: {
      tournamentId: tournament.id,
      slot: body.slot,
      court: body.court
    }
  })

  emitToTournament(code!, 'result:deleted', {
    slot: body.slot,
    court: body.court
  })

  return { success: true }
})
