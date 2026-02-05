import { prisma } from '../../../utils/prisma'
import { emitToTournament } from '../../../utils/socket'

interface SaveResultBody {
  slot: number
  court: 'court1' | 'court2'
  player1: string
  player2: string
  score1: number
  score2: number
  winner: string
}

export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code')
  const body = await readBody<SaveResultBody>(event)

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

  const result = await prisma.matchResult.upsert({
    where: {
      tournamentId_slot_court: {
        tournamentId: tournament.id,
        slot: body.slot,
        court: body.court
      }
    },
    update: {
      player1: body.player1,
      player2: body.player2,
      score1: body.score1,
      score2: body.score2,
      winner: body.winner
    },
    create: {
      tournamentId: tournament.id,
      slot: body.slot,
      court: body.court,
      player1: body.player1,
      player2: body.player2,
      score1: body.score1,
      score2: body.score2,
      winner: body.winner
    }
  })

  const resultData = {
    id: result.id,
    slot: result.slot,
    court: result.court,
    player1: result.player1,
    player2: result.player2,
    score1: result.score1,
    score2: result.score2,
    winner: result.winner
  }

  emitToTournament(code!, 'result:updated', resultData)

  return resultData
})
