import type { MatchSlot, TournamentConfig } from '~/stores/tournament'

export type { TournamentConfig }

export interface ScheduleStats {
  totalMatches: number
  totalSlots: number
  totalTime: number
  matchesPerPlayer: number
  rounds: number
}

export function useScheduleGenerator() {
  function generateAllPairs(players: string[]): [string, string][] {
    const pairs: [string, string][] = []
    for (let i = 0; i < players.length; i++) {
      for (let j = i + 1; j < players.length; j++) {
        pairs.push([players[i], players[j]])
      }
    }
    return pairs
  }

  function calculateStats(config: TournamentConfig): ScheduleStats {
    const n = config.players.length
    const matchesPerRound = (n * (n - 1)) / 2
    const slotsPerRound = Math.ceil(matchesPerRound / config.courts)
    
    let totalSlots: number
    let totalTime: number
    let rounds: number
    
    if (config.timeMode === 'fixed_match') {
      totalSlots = slotsPerRound
      totalTime = totalSlots * config.matchDuration
      rounds = 1
    } else {
      totalSlots = Math.floor(config.totalTime / config.matchDuration)
      totalTime = config.totalTime
      rounds = Math.ceil(totalSlots / slotsPerRound)
    }

    const totalMatches = totalSlots * config.courts
    const matchesPerPlayer = Math.floor((totalMatches * 2) / n)

    return {
      totalMatches,
      totalSlots,
      totalTime,
      matchesPerPlayer,
      rounds
    }
  }

  function generateSchedule(config: TournamentConfig): MatchSlot[] {
    const { players, courts, matchDuration, timeMode, totalTime } = config
    const allPairs = generateAllPairs(players)
    const schedule: MatchSlot[] = []
    
    let maxSlots: number
    if (timeMode === 'fixed_match') {
      maxSlots = Math.ceil(allPairs.length / courts)
    } else {
      maxSlots = Math.floor(totalTime / matchDuration)
    }
    
    const playerMatchCount: Record<string, number> = {}
    players.forEach(p => playerMatchCount[p] = 0)
    
    const pairPlayCount: Record<string, number> = {}
    allPairs.forEach(pair => {
      pairPlayCount[`${pair[0]}-${pair[1]}`] = 0
    })
    
    let slotNumber = 1
    let currentTimeMinutes = 0
    let currentRound = 1
    let slotsInCurrentRound = 0
    const slotsPerRound = Math.ceil(allPairs.length / courts)
    
    while (slotNumber <= maxSlots) {
      const slotMatches: [string, string][] = []
      const playersInSlot = new Set<string>()
      
      const sortedPairs = [...allPairs].sort((a, b) => {
        const countA = pairPlayCount[`${a[0]}-${a[1]}`]
        const countB = pairPlayCount[`${b[0]}-${b[1]}`]
        if (countA !== countB) return countA - countB
        
        const playerCountA = playerMatchCount[a[0]] + playerMatchCount[a[1]]
        const playerCountB = playerMatchCount[b[0]] + playerMatchCount[b[1]]
        return playerCountA - playerCountB
      })
      
      for (const pair of sortedPairs) {
        if (slotMatches.length >= courts) break
        
        if (!playersInSlot.has(pair[0]) && !playersInSlot.has(pair[1])) {
          slotMatches.push(pair)
          playersInSlot.add(pair[0])
          playersInSlot.add(pair[1])
          pairPlayCount[`${pair[0]}-${pair[1]}`]++
          playerMatchCount[pair[0]]++
          playerMatchCount[pair[1]]++
        }
      }
      
      if (slotMatches.length === 0) break
      
      const startTime = formatTime(currentTimeMinutes)
      const endTime = formatTime(currentTimeMinutes + matchDuration)
      
      const restingPlayers = players.filter(p => !playersInSlot.has(p))
      
      slotsInCurrentRound++
      const isNewRound = slotsInCurrentRound === 1
      
      const slot: MatchSlot = {
        slot: slotNumber,
        time: `${startTime}-${endTime}`,
        court1: slotMatches[0] || ['', ''],
        court2: slotMatches[1] || ['', ''],
        resting: restingPlayers
      }
      
      if (isNewRound) {
        slot.round = `Раунд ${currentRound}`
      }
      
      schedule.push(slot)
      
      if (slotsInCurrentRound >= slotsPerRound) {
        currentRound++
        slotsInCurrentRound = 0
      }
      
      slotNumber++
      currentTimeMinutes += matchDuration
    }
    
    return schedule
  }

  function formatTime(minutes: number): string {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}:${mins.toString().padStart(2, '0')}`
  }

  function getMaxCourts(playerCount: number): number {
    return Math.floor(playerCount / 2)
  }

  function validateConfig(config: TournamentConfig): { valid: boolean; error?: string } {
    if (config.players.length < 3) {
      return { valid: false, error: 'Минимум 3 игрока' }
    }
    
    if (config.courts < 1) {
      return { valid: false, error: 'Минимум 1 корт' }
    }
    
    const maxCourts = getMaxCourts(config.players.length)
    if (config.courts > maxCourts) {
      return { valid: false, error: `Максимум ${maxCourts} кортов для ${config.players.length} игроков` }
    }
    
    if (config.matchDuration < 1) {
      return { valid: false, error: 'Время матча должно быть больше 0' }
    }
    
    const uniqueNames = new Set(config.players.map(p => p.trim().toLowerCase()))
    if (uniqueNames.size !== config.players.length) {
      return { valid: false, error: 'Имена игроков должны быть уникальными' }
    }
    
    if (config.players.some(p => !p.trim())) {
      return { valid: false, error: 'Имена игроков не могут быть пустыми' }
    }
    
    return { valid: true }
  }

  return {
    generateSchedule,
    calculateStats,
    getMaxCourts,
    validateConfig,
    formatTime
  }
}
