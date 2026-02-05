<script setup lang="ts">
import { useTournamentStore } from '~/stores/tournament'
import { useScheduleGenerator } from '~/composables/useScheduleGenerator'

const store = useTournamentStore()
const router = useRouter()
const { generateSchedule, validateConfig, getMaxCourts } = useScheduleGenerator()

const tournamentName = ref('')
const players = ref<string[]>(['Игрок 1', 'Игрок 2', 'Игрок 3'])
const courts = ref(1)
const matchDuration = ref(7)
const timeMode = ref<'fixed_match' | 'fixed_total'>('fixed_match')
const totalTime = ref(90)

const validationError = ref('')
const isCreating = ref(false)
const createdCode = ref<string | null>(null)

watch(players, (newPlayers) => {
  const max = getMaxCourts(newPlayers.length)
  if (courts.value > max) {
    courts.value = Math.max(1, max)
  }
}, { deep: true })

const canStart = computed(() => {
  if (!tournamentName.value.trim()) {
    validationError.value = 'Введите название турнира'
    return false
  }
  
  const config = {
    players: players.value,
    courts: courts.value,
    matchDuration: matchDuration.value,
    timeMode: timeMode.value,
    totalTime: totalTime.value
  }
  
  const validation = validateConfig(config)
  validationError.value = validation.error || ''
  return validation.valid
})

async function startTournament() {
  if (!canStart.value || isCreating.value) return
  
  isCreating.value = true
  
  try {
    const config = {
      players: players.value.map(p => p.trim()),
      courts: courts.value,
      matchDuration: matchDuration.value,
      timeMode: timeMode.value,
      totalTime: totalTime.value
    }
    
    const schedule = generateSchedule(config)
    const code = await store.createTournament(tournamentName.value.trim(), config, schedule)
    createdCode.value = code
  } catch (e) {
    console.error('Failed to create tournament:', e)
  } finally {
    isCreating.value = false
  }
}

function goToTournament() {
  router.push('/')
}

function copyCode() {
  if (createdCode.value) {
    navigator.clipboard.writeText(createdCode.value)
    store.setStatusMessage('📋 Код скопирован!')
  }
}

useHead({
  title: 'Создать турнир - Сквош'
})
</script>

<template>
  <div class="min-h-screen p-4">
    <div class="max-w-2xl mx-auto">
      <div class="bg-white/10 rounded-2xl p-6 backdrop-blur-md shadow-lg">
        <template v-if="createdCode">
          <div class="text-center space-y-6">
            <h1 class="text-2xl sm:text-3xl font-bold">
              🎉 Турнир создан!
            </h1>
            
            <p class="text-white/80">
              Поделитесь этим кодом с другими игроками:
            </p>
            
            <div class="bg-white/20 rounded-xl p-6">
              <div class="text-4xl sm:text-5xl font-mono font-bold tracking-widest mb-4">
                {{ createdCode }}
              </div>
              <button
                class="px-6 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-all"
                @click="copyCode"
              >
                📋 Копировать код
              </button>
            </div>
            
            <p class="text-sm text-white/60">
              Игроки могут ввести этот код на странице "Присоединиться"
            </p>
            
            <button
              class="w-full py-4 rounded-xl font-bold text-lg bg-green-500 hover:bg-green-600 transition-all"
              @click="goToTournament"
            >
              🎯 Перейти к турниру
            </button>
          </div>
        </template>
        
        <template v-else>
          <h1 class="text-2xl sm:text-3xl font-bold text-center mb-6">
            🏓 Создать турнир
          </h1>

          <div class="space-y-8">
            <div class="bg-white/5 rounded-xl p-4">
              <h3 class="text-lg font-bold mb-3">Название турнира</h3>
              <input
                v-model="tournamentName"
                type="text"
                placeholder="Например: Вечерний турнир"
                class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-green-500 transition-colors"
              >
            </div>

            <div class="bg-white/5 rounded-xl p-4">
              <PlayersList v-model="players" />
            </div>

            <div class="bg-white/5 rounded-xl p-4">
              <TournamentSettings
                :player-count="players.length"
                v-model:courts="courts"
                v-model:match-duration="matchDuration"
                v-model:time-mode="timeMode"
                v-model:total-time="totalTime"
              />
            </div>

            <div v-if="validationError" class="bg-red-500/30 border border-red-500/50 rounded-xl p-4 text-center">
              {{ validationError }}
            </div>

            <div v-if="store.error" class="bg-red-500/30 border border-red-500/50 rounded-xl p-4 text-center">
              {{ store.error }}
            </div>

            <button
              class="w-full py-4 rounded-xl font-bold text-lg transition-all"
              :class="canStart && !isCreating
                ? 'bg-green-500 hover:bg-green-600 active:scale-98' 
                : 'bg-gray-500/50 cursor-not-allowed'"
              :disabled="!canStart || isCreating"
              @click="startTournament"
            >
              <template v-if="isCreating">
                ⏳ Создание...
              </template>
              <template v-else>
                🎯 Создать турнир
              </template>
            </button>

            <div class="text-center pt-4 border-t border-white/20">
              <p class="text-white/60 mb-2">Уже есть код турнира?</p>
              <NuxtLink
                to="/join"
                class="text-green-400 hover:text-green-300 font-medium"
              >
                → Присоединиться к турниру
              </NuxtLink>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.active\:scale-98:active {
  transform: scale(0.98);
}
</style>
