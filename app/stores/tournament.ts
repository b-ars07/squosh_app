import { defineStore } from 'pinia'

function getErrorMessage(e: unknown, fallback: string): string {
  if (e && typeof e === 'object' && 'message' in e && typeof e.message === 'string') {
    return e.message
  }
  return fallback
}

function getErrorStatusCode(e: unknown): number | undefined {
  if (e && typeof e === 'object' && 'statusCode' in e && typeof e.statusCode === 'number') {
    return e.statusCode
  }
  return undefined
}

export interface MatchSlot {
  slot: number
  time: string
  court1: [string, string]
  court2: [string, string]
  resting: string[]
  round?: string
  balanced?: boolean
}

export interface MatchResult {
  player1: string
  player2: string
  score1: number
  score2: number
  winner: string
  slot: number
  court: 'court1' | 'court2'
}

export interface PlayerStats {
  matches: number
  wins: number
  losses: number
  ballsFor: number
  ballsAgainst: number
  difference: number
  winRate: string
}

export interface TournamentConfig {
  players: string[]
  courts: number
  matchDuration: number
  timeMode: 'fixed_match' | 'fixed_total'
  totalTime: number
  isConfigured: boolean
}

const DEFAULT_CONFIG: TournamentConfig = {
  players: [],
  courts: 1,
  matchDuration: 7,
  timeMode: 'fixed_match',
  totalTime: 90,
  isConfigured: false
}

const STORAGE_KEY = 'squash_tournament_code'

function getSavedCode(): string | null {
  if (import.meta.server) return null
  return localStorage.getItem(STORAGE_KEY)
}

function saveCode(code: string | null) {
  if (import.meta.server) return
  if (code) {
    localStorage.setItem(STORAGE_KEY, code)
  } else {
    localStorage.removeItem(STORAGE_KEY)
  }
}

export const useTournamentStore = defineStore('tournament', {
  state: () => ({
    tournamentId: null as string | null,
    tournamentCode: null as string | null,
    tournamentName: '' as string,
    config: { ...DEFAULT_CONFIG } as TournamentConfig,
    schedule: [] as MatchSlot[],
    randomMatches: [] as MatchSlot[],
    matchResults: {} as Record<string, MatchResult>,
    isLoading: false,
    isConnected: false,
    error: null as string | null,
    statusMessage: '',
    isInitialized: false
  }),

  getters: {
    isConfigured: (state): boolean => state.config.isConfigured && state.schedule.length > 0,
    hasActiveTournament: (state): boolean => !!state.tournamentCode,
    players: (state): string[] => state.config.players,
    allMatches: (state): MatchSlot[] => [...state.schedule, ...state.randomMatches],

    getPlayerStats: (state) => {
      return (player: string): PlayerStats => {
        let wins = 0, losses = 0, ballsFor = 0, ballsAgainst = 0, matches = 0

        Object.values(state.matchResults).forEach((result) => {
          if (result.player1 === player) {
            matches++
            ballsFor += result.score1
            ballsAgainst += result.score2
            if (result.winner === player) wins++
            else losses++
          } else if (result.player2 === player) {
            matches++
            ballsFor += result.score2
            ballsAgainst += result.score1
            if (result.winner === player) wins++
            else losses++
          }
        })

        return {
          matches,
          wins,
          losses,
          ballsFor,
          ballsAgainst,
          difference: ballsFor - ballsAgainst,
          winRate: matches > 0 ? ((wins / matches) * 100).toFixed(1) : '0.0'
        }
      }
    },

    getPlayerMatchCount: (state) => {
      return (player: string): number => {
        const allMatches = [...state.schedule, ...state.randomMatches]
        return allMatches.filter(match =>
          match.court1.includes(player) || match.court2.includes(player)
        ).length
      }
    },

    standings(): Array<{ player: string } & PlayerStats> {
      const result = this.players.map(player => ({
        player,
        ...this.getPlayerStats(player)
      }))

      result.sort((a, b) => {
        if (a.wins !== b.wins) return b.wins - a.wins
        if (a.difference !== b.difference) return b.difference - a.difference
        return a.player.localeCompare(b.player)
      })

      return result
    },

    getHeadToHead: (state) => {
      return (player1: string, player2: string): { wins: number; total: number; scores: string[] } => {
        const results = Object.values(state.matchResults).filter(r =>
          (r.player1 === player1 && r.player2 === player2) ||
          (r.player1 === player2 && r.player2 === player1)
        )

        if (results.length === 0) {
          return { wins: 0, total: 0, scores: [] }
        }

        const wins = results.filter(r => r.winner === player1).length
        const scores = results.map(r => {
          if (r.player1 === player1) {
            return `${r.score1}:${r.score2}`
          } else {
            return `${r.score2}:${r.score1}`
          }
        })

        return { wins, total: results.length, scores }
      }
    },

    tournamentBalance(state): { min: number; max: number; isBalanced: boolean } {
      if (this.players.length === 0) {
        return { min: 0, max: 0, isBalanced: true }
      }
      const counts = this.players.map(p => this.getPlayerMatchCount(p))
      const min = Math.min(...counts)
      const max = Math.max(...counts)
      return { min, max, isBalanced: (max - min) <= 1 }
    }
  },

  actions: {
    async createTournament(name: string, config: Omit<TournamentConfig, 'isConfigured'>, schedule: MatchSlot[]) {
      this.isLoading = true
      this.error = null

      try {
        const response = await $fetch<{ id: string; code: string; name: string }>('/api/tournaments', {
          method: 'POST',
          body: { name, config, schedule }
        })

        this.tournamentId = response.id
        this.tournamentCode = response.code
        this.tournamentName = response.name
        this.config = { ...config, isConfigured: true }
        this.schedule = schedule
        this.randomMatches = []
        this.matchResults = {}
        this.isInitialized = true

        saveCode(response.code)
        this.connectSocket()

        this.statusMessage = `✅ Турнир создан! Код: ${response.code}`
        return response.code
      } catch (e: unknown) {
        this.error = getErrorMessage(e, 'Ошибка создания турнира')
        throw e
      } finally {
        this.isLoading = false
      }
    },

    async joinTournament(code: string) {
      this.isLoading = true
      this.error = null

      try {
        const response = await $fetch<{
          id: string
          code: string
          name: string
          config: TournamentConfig
          schedule: MatchSlot[]
          randomMatches: MatchSlot[]
          matchResults: Record<string, MatchResult>
        }>(`/api/tournaments/${code}`)

        this.tournamentId = response.id
        this.tournamentCode = response.code
        this.tournamentName = response.name
        this.config = response.config
        this.schedule = response.schedule
        this.randomMatches = response.randomMatches
        this.matchResults = response.matchResults
        this.isInitialized = true

        saveCode(response.code)
        this.connectSocket()

        this.statusMessage = `✅ Подключено к турниру "${response.name}"`
        return true
      } catch (e: unknown) {
        if (getErrorStatusCode(e) === 404) {
          this.error = 'Турнир не найден'
        } else {
          this.error = getErrorMessage(e, 'Ошибка подключения')
        }
        throw e
      } finally {
        this.isLoading = false
      }
    },

    connectSocket() {
      this.isConnected = true
    },

    disconnectSocket() {
      this.isConnected = false
    },

    leaveTournament() {
      this.disconnectSocket()
      
      saveCode(null)
      this.tournamentId = null
      this.tournamentCode = null
      this.tournamentName = ''
      this.config = { ...DEFAULT_CONFIG }
      this.schedule = []
      this.randomMatches = []
      this.matchResults = {}
      this.error = null
      this.statusMessage = ''
      this.isInitialized = true
    },

    async restoreFromSavedCode() {
      if (import.meta.server) return false
      
      const savedCode = getSavedCode()
      if (!savedCode || this.tournamentCode) {
        this.isInitialized = true
        return false
      }

      try {
        await this.joinTournament(savedCode)
        return true
      } catch (e) {
        saveCode(null)
        this.isInitialized = true
        return false
      }
    },

    getMatchId(court: 'court1' | 'court2', slot: number): string {
      return `${court}-${slot}`
    },

    async setMatchResult(court: 'court1' | 'court2', slot: number, score1: number, score2: number, winner: string) {
      if (!this.tournamentCode) return

      const matchData = this.allMatches[slot - 1]
      if (!matchData) return

      const players = court === 'court1' ? matchData.court1 : matchData.court2

      try {
        await $fetch(`/api/tournaments/${this.tournamentCode}/results`, {
          method: 'POST',
          body: {
            slot,
            court,
            player1: players[0],
            player2: players[1],
            score1,
            score2,
            winner
          }
        })

        const key = `${court}-${slot}`
        this.matchResults[key] = {
          player1: players[0],
          player2: players[1],
          score1,
          score2,
          winner,
          slot,
          court
        }
      } catch (e: unknown) {
        this.error = getErrorMessage(e, 'Ошибка сохранения результата')
        throw e
      }
    },

    async clearMatchResult(court: 'court1' | 'court2', slot: number) {
      if (!this.tournamentCode) return

      try {
        await $fetch(`/api/tournaments/${this.tournamentCode}/results`, {
          method: 'DELETE',
          body: { slot, court }
        })

        const key = `${court}-${slot}`
        delete this.matchResults[key]
      } catch (e: unknown) {
        this.error = getErrorMessage(e, 'Ошибка удаления результата')
        throw e
      }
    },

    async addBalancedMatch(): Promise<{ slot: number; minCount: number; maxCount: number } | null> {
      if (!this.tournamentCode || this.players.length < 4) {
        return null
      }

      const playerMatchCounts = this.players.map(player => ({
        player,
        count: this.getPlayerMatchCount(player)
      }))

      playerMatchCounts.sort((a, b) => a.count - b.count)

      const minMatches = playerMatchCounts[0].count
      const playersWithMinMatches = playerMatchCounts.filter(p => p.count === minMatches)
      const playersWithMinPlusOne = playerMatchCounts.filter(p => p.count === minMatches + 1)

      let selectedPlayers: string[] = []

      if (playersWithMinMatches.length >= 4) {
        selectedPlayers = playersWithMinMatches.slice(0, 4).map(p => p.player)
      } else if (playersWithMinMatches.length === 3 && playersWithMinPlusOne.length >= 1) {
        selectedPlayers = [...playersWithMinMatches.map(p => p.player), playersWithMinPlusOne[0].player]
      } else if (playersWithMinMatches.length === 2 && playersWithMinPlusOne.length >= 2) {
        selectedPlayers = [...playersWithMinMatches.map(p => p.player), ...playersWithMinPlusOne.slice(0, 2).map(p => p.player)]
      } else if (playersWithMinMatches.length >= 1 && playersWithMinPlusOne.length >= 3) {
        selectedPlayers = [playersWithMinMatches[0].player, ...playersWithMinPlusOne.slice(0, 3).map(p => p.player)]
      } else {
        return null
      }

      const shuffledSelected = [...selectedPlayers].sort(() => Math.random() - 0.5)
      const court1: [string, string] = [shuffledSelected[0], shuffledSelected[1]]
      const court2: [string, string] = [shuffledSelected[2], shuffledSelected[3]]
      const restingPlayers = this.players.filter(p => !selectedPlayers.includes(p))

      const currentSlots = this.schedule.length + this.randomMatches.length
      const newSlot = currentSlots + 1
      const startMinutes = (newSlot - 1) * this.config.matchDuration
      const endMinutes = newSlot * this.config.matchDuration
      const startTime = `${Math.floor(startMinutes / 60)}:${(startMinutes % 60).toString().padStart(2, '0')}`
      const endTime = `${Math.floor(endMinutes / 60)}:${(endMinutes % 60).toString().padStart(2, '0')}`

      try {
        await $fetch(`/api/tournaments/${this.tournamentCode}/match`, {
          method: 'POST',
          body: {
            slot: newSlot,
            time: `${startTime}-${endTime}`,
            court1,
            court2,
            resting: restingPlayers
          }
        })

        this.randomMatches.push({
          slot: newSlot,
          time: `${startTime}-${endTime}`,
          court1,
          court2,
          resting: restingPlayers,
          balanced: true
        })

        const minCount = Math.min(...playerMatchCounts.map(p => p.count))
        const maxCount = Math.max(...this.players.map(p => this.getPlayerMatchCount(p)))

        return { slot: newSlot, minCount, maxCount }
      } catch (e: unknown) {
        this.error = getErrorMessage(e, 'Ошибка добавления матча')
        throw e
      }
    },

    clearAllResults() {
      this.matchResults = {}
      this.randomMatches = []
      this.statusMessage = '🗑️ Результаты очищены (локально)'
    },

    setStatusMessage(message: string) {
      this.statusMessage = message
      setTimeout(() => {
        this.statusMessage = ''
      }, 3000)
    }
  }
})
