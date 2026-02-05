<script setup lang="ts">
import { useTournamentStore } from '~/stores/tournament'

const store = useTournamentStore()
const router = useRouter()

const activeTab = ref('schedule')
const showCodeModal = ref(false)

const tabs = [
  { id: 'schedule', label: 'Игры', icon: '📅' },
  { id: 'standings', label: 'Таблица', icon: '🏆' },
  { id: 'matrix', label: 'Матрица', icon: '📊' },
  { id: 'stats', label: 'Статистика', icon: '📈' }
]

onMounted(async () => {
  if (!store.hasActiveTournament) {
    const restored = await store.restoreFromSavedCode()
    if (!restored) {
      router.replace('/join')
    }
  } else {
    store.isInitialized = true
  }
})

watch(() => store.hasActiveTournament, (hasActive) => {
  if (store.isInitialized && !hasActive) {
    router.replace('/join')
  }
})

function leaveTournament() {
  if (confirm('Покинуть турнир? Вы сможете вернуться по коду.')) {
    store.leaveTournament()
    router.push('/join')
  }
}

function copyCode() {
  if (store.tournamentCode) {
    navigator.clipboard.writeText(store.tournamentCode)
    store.setStatusMessage('📋 Код скопирован!')
  }
}

const tournamentInfo = computed(() => {
  const { players, courts, matchDuration } = store.config
  return `${players.length} игроков • ${courts} корт${courts > 1 ? 'а' : ''} • ${matchDuration} мин/матч`
})

useHead({
  title: computed(() => store.tournamentName ? `${store.tournamentName} - Сквош` : 'Сквош турнир')
})
</script>

<template>
  <div class="min-h-screen p-2.5">
    <div class="max-w-full mx-auto bg-white/10 rounded-2xl p-4 backdrop-blur-md shadow-lg">
      <div class="flex items-center justify-between mb-2">
        <h1 class="text-xl sm:text-2xl font-bold drop-shadow-md leading-tight truncate flex-1">
          🏓 {{ store.tournamentName || 'Сквош турнир' }}
        </h1>
        
        <button
          v-if="store.tournamentCode"
          class="ml-2 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-mono font-bold transition-all flex items-center gap-2"
          @click="showCodeModal = true"
        >
          <span class="hidden sm:inline">Код:</span>
          {{ store.tournamentCode }}
        </button>
      </div>
      
      <p class="text-center text-white/70 text-sm mb-2">
        {{ tournamentInfo }}
      </p>


      <div v-if="store.statusMessage" class="storage-info mb-4">
        {{ store.statusMessage }}
      </div>

      <TabNavigation
        v-model="activeTab"
        :tabs="tabs"
      />

      <div v-show="activeTab === 'schedule'">
        <ScheduleTable />
      </div>

      <div v-show="activeTab === 'standings'">
        <StandingsTable />
      </div>

      <div v-show="activeTab === 'matrix'">
        <MatrixTable />
      </div>

      <div v-show="activeTab === 'stats'">
        <StatsGrid />
      </div>

      <div class="mt-6 pt-4 border-t border-white/20">
        <button
          class="w-full py-3 rounded-xl font-medium bg-white/10 hover:bg-white/20 transition-all text-white/80"
          @click="leaveTournament"
        >
          🚪 Покинуть турнир
        </button>
      </div>
    </div>

    <Teleport to="body">
      <div 
        v-if="showCodeModal"
        class="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50"
        @click.self="showCodeModal = false"
      >
        <div class="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
          <h2 class="text-xl font-bold text-center mb-4">Код турнира</h2>
          
          <div class="bg-white/10 rounded-xl p-4 text-center mb-4">
            <div class="text-4xl font-mono font-bold tracking-widest mb-2">
              {{ store.tournamentCode }}
            </div>
            <p class="text-sm text-white/60">
              Поделитесь с другими игроками
            </p>
          </div>
          
          <div class="flex gap-2">
            <button
              class="flex-1 py-3 bg-green-500 hover:bg-green-600 rounded-xl font-medium transition-all"
              @click="copyCode(); showCodeModal = false"
            >
              📋 Копировать
            </button>
            <button
              class="flex-1 py-3 bg-white/20 hover:bg-white/30 rounded-xl font-medium transition-all"
              @click="showCodeModal = false"
            >
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
@media (max-width: 400px) {
  h1 {
    font-size: 1.25rem;
  }
}

@media (max-height: 500px) and (orientation: landscape) {
  h1 {
    font-size: 1.1rem;
    margin-bottom: 0.25rem;
  }
}
</style>
