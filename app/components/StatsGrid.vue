<script setup lang="ts">
import { useTournamentStore } from '~/stores/tournament'

const store = useTournamentStore()

function getBalancedMatchCount(player: string): number {
  return store.randomMatches.filter(m =>
    m.balanced && (m.court1.includes(player) || m.court2.includes(player))
  ).length
}
</script>

<template>
  <div>
    <h2 class="text-center mb-4 text-xl font-bold">📈 Статистика</h2>

    <div class="grid grid-cols-1 gap-3 my-4">
      <div
        v-for="player in store.players"
        :key="player"
        class="player-card"
      >
        <div class="text-lg font-bold mb-2 text-center">{{ player }}</div>
        <div class="text-sm leading-relaxed">
          <div class="py-0.5">
            <strong>Матчей запланировано:</strong> {{ store.getPlayerMatchCount(player) }}
          </div>
          <div class="py-0.5">
            <strong>Сыграно:</strong> {{ store.getPlayerStats(player).matches }}/{{ store.getPlayerMatchCount(player) }}
          </div>
          <div class="py-0.5">
            <strong>Победы:</strong> {{ store.getPlayerStats(player).wins }}
          </div>
          <div class="py-0.5">
            <strong>Поражения:</strong> {{ store.getPlayerStats(player).losses }}
          </div>
          <div class="py-0.5">
            <strong>Процент побед:</strong> {{ store.getPlayerStats(player).winRate }}%
          </div>
          <div class="py-0.5">
            <strong>Мячи за/против:</strong>
            {{ store.getPlayerStats(player).ballsFor }}/{{ store.getPlayerStats(player).ballsAgainst }}
          </div>
          <div class="py-0.5">
            <strong>Разность:</strong>
            {{ store.getPlayerStats(player).difference >= 0 ? '+' : '' }}{{ store.getPlayerStats(player).difference }}
          </div>
          <div v-if="getBalancedMatchCount(player) > 0" class="py-0.5 text-green-400">
            <strong>Доп. матчей:</strong> {{ getBalancedMatchCount(player) }}
          </div>
        </div>
      </div>

      <!-- Tournament Balance Card -->
      <div
        class="player-card"
        :class="{
          'bg-green-500/20': store.tournamentBalance.isBalanced,
          'bg-yellow-500/20': !store.tournamentBalance.isBalanced
        }"
      >
        <div class="text-lg font-bold mb-2 text-center">⚖️ Баланс турнира</div>
        <div class="text-sm text-center">
          <div class="py-0.5">
            <strong>Разброс матчей:</strong>
            {{ store.tournamentBalance.min }} - {{ store.tournamentBalance.max }}
          </div>
          <div class="py-0.5">
            <strong>Статус:</strong>
            {{ store.tournamentBalance.isBalanced ? '✅ Сбалансирован' : '⚠️ Можно улучшить' }}
          </div>
          <div class="py-0.5">
            <strong>Всего слотов:</strong> {{ store.allMatches.length }}
          </div>
          <div v-if="!store.tournamentBalance.isBalanced" class="mt-2 italic">
            Добавьте матч для баланса
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
