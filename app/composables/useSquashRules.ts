export interface ScoreValidationResult {
  isValid: boolean
  winner: string | null
  statusText: string
  statusType: 'valid' | 'invalid' | 'neutral'
}

export function useSquashRules() {
  function validateScore(
    score1: number,
    score2: number,
    player1Name: string,
    player2Name: string
  ): ScoreValidationResult {
    if (score1 === 0 && score2 === 0) {
      return {
        isValid: false,
        winner: null,
        statusText: '',
        statusType: 'neutral'
      }
    }

    if (score1 >= 11 || score2 >= 11) {
      const diff = Math.abs(score1 - score2)

      if (diff >= 2) {
        const winner = score1 > score2 ? player1Name : player2Name
        return {
          isValid: true,
          winner,
          statusText: `Победа ${winner}`,
          statusType: 'valid'
        }
      } else {
        return {
          isValid: false,
          winner: null,
          statusText: 'Нужен отрыв в 2!',
          statusType: 'invalid'
        }
      }
    }

    return {
      isValid: false,
      winner: null,
      statusText: 'До 11 очков',
      statusType: 'invalid'
    }
  }

  function hasScore(score1: number, score2: number): boolean {
    return score1 > 0 || score2 > 0
  }

  return {
    validateScore,
    hasScore
  }
}
