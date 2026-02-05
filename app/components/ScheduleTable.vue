<script setup lang="ts">
import { useTournamentStore } from '~/stores/tournament'

const store = useTournamentStore()

const balancedMatchInfo = ref('')
const isAddingMatch = ref(false)

const hasTwoCourts = computed(() => store.config.courts >= 2)
const canAddBalancedMatch = computed(() => store.players.length >= 4 && !isAddingMatch.value)

async function addBalancedMatch() {
  if (isAddingMatch.value) return
  
  isAddingMatch.value = true
  try {
    const result = await store.addBalancedMatch()
    if (result) {
      balancedMatchInfo.value = `✅ Добавлен слот ${result.slot}. Разброс: ${result.minCount}-${result.maxCount}`
      setTimeout(() => {
        balancedMatchInfo.value = ''
      }, 4000)
    }
  } catch (e) {
    console.error('Failed to add balanced match:', e)
    balancedMatchInfo.value = '❌ Ошибка добавления матча'
    setTimeout(() => {
      balancedMatchInfo.value = ''
    }, 4000)
  } finally {
    isAddingMatch.value = false
  }
}

function clearAllResults() {
  if (confirm('Очистить все результаты? Расписание останется.')) {
    store.clearAllResults()
    store.setStatusMessage('🗑️ Результаты очищены')
  }
}
</script>

<template>
  <div>
    <div class="warning-box mb-4">
      <strong>🎯 Правила:</strong> До 11 очков с отрывом в 2 очка
    </div>

    <p class="text-sm text-white/80 italic text-center mb-4">
      🟢 Корт 1 
      <template v-if="hasTwoCourts">| 🔵 Корт 2 </template>
      | 🟡 Отдых
    </p>

    <div class="text-center mb-4">
      <button 
        v-if="store.players.length >= 4"
        class="btn btn-primary m-2 w-[calc(50%-16px)]" 
        :disabled="isAddingMatch"
        @click="addBalancedMatch"
      >
        <template v-if="isAddingMatch">⏳ Добавление...</template>
        <template v-else>⚖️ Добавить матч</template>
      </button>
      <button class="btn btn-danger m-2 w-[calc(50%-16px)]" @click="clearAllResults">
        🗑️ Очистить результаты
      </button>
      <div v-if="balancedMatchInfo" class="text-sm text-green-400 mt-2">
        {{ balancedMatchInfo }}
      </div>
    </div>

    <div class="overflow-x-auto rounded-xl">
      <table class="w-full border-collapse bg-white/10 rounded-xl overflow-hidden text-[13px]">
        <thead>
          <tr>
            <th class="table-cell table-header">№</th>
            <th class="table-cell table-header">Время</th>
            <th class="table-cell table-header font-bold text-[11px]">🟢 Корт 1</th>
            <th class="table-cell table-header">Счет</th>
            <template v-if="hasTwoCourts">
              <th class="table-cell table-header font-bold text-[11px]">🔵 Корт 2</th>
              <th class="table-cell table-header">Счет</th>
            </template>
            <th class="table-cell table-header">🟡 Отдых</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="match in store.allMatches" :key="match.slot">
            <td 
              class="table-cell"
              :class="{
                'bg-white/20 font-bold text-[11px]': match.round,
                'bg-green-500/30 font-bold text-[11px]': match.balanced && !match.round
              }"
            >
              {{ match.slot }}
              <template v-if="match.round || match.balanced">
                <br><small>{{ match.round || 'Доп' }}</small>
              </template>
            </td>
            <td class="table-cell text-[11px] text-white/90 font-bold">
              {{ match.time }}
            </td>
            <td class="court1-cell table-cell">
              {{ match.court1[0] }}<br>vs<br>{{ match.court1[1] }}
            </td>
            <td class="table-cell">
              <ScoreInput
                court="court1"
                :slot="match.slot"
                :player1="match.court1[0]"
                :player2="match.court1[1]"
              />
            </td>
            <template v-if="hasTwoCourts">
              <td class="court2-cell table-cell">
                <template v-if="match.court2[0] && match.court2[1]">
                  {{ match.court2[0] }}<br>vs<br>{{ match.court2[1] }}
                </template>
                <template v-else>
                  <span class="text-white/40">—</span>
                </template>
              </td>
              <td class="table-cell">
                <template v-if="match.court2[0] && match.court2[1]">
                  <ScoreInput
                    court="court2"
                    :slot="match.slot"
                    :player1="match.court2[0]"
                    :player2="match.court2[1]"
                  />
                </template>
              </td>
            </template>
            <td class="resting-cell table-cell">
              {{ match.resting.length > 0 ? match.resting.join(', ') : '—' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
