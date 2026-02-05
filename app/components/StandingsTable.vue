<script setup lang="ts">
import { useTournamentStore } from '~/stores/tournament'

const store = useTournamentStore()

function getMedal(index: number): string {
  const medals = ['🥇', '🥈', '🥉']
  if (index < 3) return medals[index]
  return `${index + 1}`
}
</script>

<template>
  <div>
    <h2 class="text-center mb-4 text-xl font-bold">🏆 Турнирная таблица</h2>
    <p class="text-sm text-white/80 italic text-center mb-4">
      Сортировка: победы → разность мячей
    </p>

    <div class="overflow-x-auto rounded-xl">
      <table class="w-full border-collapse bg-white/10 rounded-xl overflow-hidden text-[13px]">
        <thead>
          <tr>
            <th class="table-cell table-header">🏅</th>
            <th class="table-cell table-header">Игрок</th>
            <th class="table-cell table-header">М</th>
            <th class="table-cell table-header">П</th>
            <th class="table-cell table-header">Пор</th>
            <th class="table-cell table-header">За</th>
            <th class="table-cell table-header">Пр</th>
            <th class="table-cell table-header">±</th>
            <th class="table-cell table-header">%</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(player, index) in store.standings" :key="player.player">
            <td class="table-cell text-lg font-bold text-yellow-400">
              {{ getMedal(index) }}
            </td>
            <td class="table-cell font-bold">{{ player.player }}</td>
            <td class="table-cell">{{ player.matches }}</td>
            <td class="table-cell">{{ player.wins }}</td>
            <td class="table-cell">{{ player.losses }}</td>
            <td class="table-cell">{{ player.ballsFor }}</td>
            <td class="table-cell">{{ player.ballsAgainst }}</td>
            <td class="table-cell">
              {{ player.difference >= 0 ? '+' : '' }}{{ player.difference }}
            </td>
            <td class="table-cell">{{ player.winRate }}%</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
