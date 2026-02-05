<script setup lang="ts">
import { useTournamentStore } from '~/stores/tournament'

const store = useTournamentStore()
const router = useRouter()

const code = ref('')
const isJoining = ref(false)
const errorMessage = ref('')
const isRestoring = ref(true)

onMounted(async () => {
  if (store.hasActiveTournament) {
    router.replace('/')
    return
  }
  
  const restored = await store.restoreFromSavedCode()
  if (restored) {
    router.replace('/')
  }
  isRestoring.value = false
})

watch(code, (value) => {
  code.value = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)
})

const canJoin = computed(() => code.value.length === 6)

async function joinTournament() {
  if (!canJoin.value || isJoining.value) return
  
  isJoining.value = true
  errorMessage.value = ''
  
  try {
    await store.joinTournament(code.value)
    router.push('/')
  } catch {
    errorMessage.value = store.error || 'Не удалось присоединиться к турниру'
  } finally {
    isJoining.value = false
  }
}

useHead({
  title: 'Присоединиться - Сквош'
})
</script>

<template>
  <div class="min-h-screen p-4 flex items-center justify-center">
    <div class="max-w-md w-full">
      <div v-if="isRestoring" class="text-center py-12">
        <div class="text-4xl mb-4">🏓</div>
        <div class="text-white/70">Загрузка...</div>
      </div>
      
      <div v-else class="bg-white/10 rounded-2xl p-6 backdrop-blur-md shadow-lg">
        <h1 class="text-2xl sm:text-3xl font-bold text-center mb-2">
          🏓 Сквош турнир
        </h1>
        
        <p class="text-center text-white/70 mb-8">
          Введите код турнира для подключения
        </p>

        <div class="space-y-6">
          <div>
            <input
              v-model="code"
              type="text"
              inputmode="text"
              autocomplete="off"
              autocapitalize="characters"
              placeholder="ABCD12"
              class="w-full px-6 py-4 bg-white/20 border-2 border-white/30 rounded-xl text-center text-3xl font-mono font-bold tracking-[0.3em] text-white placeholder-white/30 focus:outline-none focus:border-green-500 transition-colors uppercase"
              @keyup.enter="joinTournament"
            >
            <p class="text-center text-white/50 text-sm mt-2">
              6 символов (буквы и цифры)
            </p>
          </div>

          <div v-if="errorMessage" class="bg-red-500/30 border border-red-500/50 rounded-xl p-4 text-center">
            {{ errorMessage }}
          </div>

          <button
            class="w-full py-4 rounded-xl font-bold text-lg transition-all"
            :class="canJoin && !isJoining
              ? 'bg-green-500 hover:bg-green-600 active:scale-98' 
              : 'bg-gray-500/50 cursor-not-allowed'"
            :disabled="!canJoin || isJoining"
            @click="joinTournament"
          >
            <template v-if="isJoining">
              ⏳ Подключение...
            </template>
            <template v-else>
              🎯 Присоединиться
            </template>
          </button>

          <div class="text-center pt-4 border-t border-white/20">
            <p class="text-white/60 mb-2">Хотите создать свой турнир?</p>
            <NuxtLink
              to="/setup"
              class="text-green-400 hover:text-green-300 font-medium"
            >
              → Создать турнир
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.active\:scale-98:active {
  transform: scale(0.98);
}
</style>
