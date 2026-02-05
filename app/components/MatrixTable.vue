<script setup lang="ts">
import { useTournamentStore } from '~/stores/tournament'

const store = useTournamentStore()
</script>

<template>
  <div>
    <h2 class="text-center mb-4 text-xl font-bold">📊 Матрица встреч</h2>
    <p class="text-sm text-white/80 italic text-center mb-4">
      Личные встречи между игроками
    </p>

    <div class="overflow-x-auto rounded-xl">
      <table class="w-full border-collapse bg-white/10 rounded-xl overflow-hidden text-[13px]">
        <thead>
          <tr>
            <th class="table-cell table-header"></th>
            <th
              v-for="player in store.players"
              :key="player"
              class="table-cell table-header"
            >
              {{ player }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="player1 in store.players" :key="player1">
            <td class="table-cell font-bold">{{ player1 }}</td>
            <td
              v-for="player2 in store.players"
              :key="player2"
              class="table-cell px-1 py-1.5 text-[10px] leading-tight"
            >
              <template v-if="player1 === player2">-</template>
              <template v-else>
                <template v-if="store.getHeadToHead(player1, player2).total === 0">
                  -
                </template>
                <template v-else>
                  {{ store.getHeadToHead(player1, player2).wins }}/{{ store.getHeadToHead(player1, player2).total }}
                </template>
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
