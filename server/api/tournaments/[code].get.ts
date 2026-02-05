import { prisma } from '../../utils/prisma'

interface MatchResultData {
  player1: string
  player2: string
  score1: number
  score2: number
  winner: string
  slot: number
  court: string
}

export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code')

  if (!code) {
    throw createError({
      statusCode: 400,
      message: 'Tournament code is required'
    })
  }

  const tournament = await prisma.tournament.findUnique({
    where: { code: code.toUpperCase() },
    include: {
      matchSlots: {
        orderBy: { slot: 'asc' }
      },
      matchResults: true
    }
  })

  if (!tournament) {
    throw createError({
      statusCode: 404,
      message: 'Tournament not found'
    })
  }

  const config = JSON.parse(tournament.config)
  
  const schedule = tournament.matchSlots
    .filter(slot => !slot.balanced)
    .map(slot => ({
      slot: slot.slot,
      time: slot.time,
      court1: JSON.parse(slot.court1),
      court2: JSON.parse(slot.court2),
      resting: JSON.parse(slot.resting),
      round: slot.round,
      balanced: slot.balanced
    }))

  const randomMatches = tournament.matchSlots
    .filter(slot => slot.balanced)
    .map(slot => ({
      slot: slot.slot,
      time: slot.time,
      court1: JSON.parse(slot.court1),
      court2: JSON.parse(slot.court2),
      resting: JSON.parse(slot.resting),
      round: slot.round,
      balanced: slot.balanced
    }))

  const matchResults: Record<string, MatchResultData> = {}
  tournament.matchResults.forEach(result => {
    const key = `${result.court}-${result.slot}`
    matchResults[key] = {
      player1: result.player1,
      player2: result.player2,
      score1: result.score1,
      score2: result.score2,
      winner: result.winner,
      slot: result.slot,
      court: result.court
    }
  })

  return {
    id: tournament.id,
    code: tournament.code,
    name: tournament.name,
    config,
    schedule,
    randomMatches,
    matchResults,
    createdAt: tournament.createdAt
  }
})
