<script setup lang="ts">
import { useScheduleGenerator } from '~/composables/useScheduleGenerator'

const props = defineProps<{
  playerCount: number
  courts: number
  matchDuration: number
  timeMode: 'fixed_match' | 'fixed_total'
  totalTime: number
}>()

const emit = defineEmits<{
  'update:courts': [value: number]
  'update:matchDuration': [value: number]
  'update:timeMode': [value: 'fixed_match' | 'fixed_total']
  'update:totalTime': [value: number]
}>()

const { getMaxCourts, calculateStats } = useScheduleGenerator()

const maxCourts = computed(() => getMaxCourts(props.playerCount))

const stats = computed(() => {
  if (props.playerCount < 3) return null
  
  return calculateStats({
    players: Array(props.playerCount).fill(''),
    courts: props.courts,
    matchDuration: props.matchDuration,
    timeMode: props.timeMode,
    totalTime: props.totalTime
  })
})

watch(() => props.playerCount, (newCount) => {
  const max = getMaxCourts(newCount)
  if (props.courts > max) {
    emit('update:courts', max)
  }
})

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours > 0) {
    return mins > 0 ? `${hours} ч ${mins} мин` : `${hours} ч`
  }
  return `${mins} мин`
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h3 class="text-lg font-bold mb-3">Количество кортов</h3>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="n in maxCourts"
          :key="n"
          class="w-12 h-12 rounded-lg font-bold transition-all"
          :class="courts === n 
            ? 'bg-green-500 scale-105' 
            : 'bg-white/20 hover:bg-white/30'"
          @click="emit('update:courts', n)"
        >
          {{ n }}
        </button>
      </div>
      <p class="text-sm text-white/60 mt-2">
        Максимум {{ maxCourts }} кортов для {{ playerCount }} игроков
      </p>
    </div>

    <div>
      <h3 class="text-lg font-bold mb-3">Режим времени</h3>
      <div class="flex flex-col sm:flex-row gap-2">
        <button
          class="flex-1 px-4 py-3 rounded-lg font-medium transition-all text-left"
          :class="timeMode === 'fixed_match' 
            ? 'bg-green-500' 
            : 'bg-white/20 hover:bg-white/30'"
          @click="emit('update:timeMode', 'fixed_match')"
        >
          <div class="font-bold">Фиксированный матч</div>
          <div class="text-sm opacity-80">Указать время на матч</div>
        </button>
        <button
          class="flex-1 px-4 py-3 rounded-lg font-medium transition-all text-left"
          :class="timeMode === 'fixed_total' 
            ? 'bg-green-500' 
            : 'bg-white/20 hover:bg-white/30'"
          @click="emit('update:timeMode', 'fixed_total')"
        >
          <div class="font-bold">Общее время</div>
          <div class="text-sm opacity-80">Указать время турнира</div>
        </button>
      </div>
    </div>

    <div>
      <h3 class="text-lg font-bold mb-3">Время матча (минуты)</h3>
      <div class="flex items-center gap-4">
        <input
          :value="matchDuration"
          type="range"
          min="3"
          max="15"
          class="flex-1 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
          @input="emit('update:matchDuration', Number(($event.target as HTMLInputElement).value))"
        >
        <div class="w-16 text-center text-2xl font-bold">
          {{ matchDuration }}
        </div>
      </div>
    </div>

    <div v-if="timeMode === 'fixed_total'">
      <h3 class="text-lg font-bold mb-3">Общее время турнира</h3>
      <div class="flex items-center gap-4">
        <input
          :value="totalTime"
          type="range"
          min="30"
          max="180"
          step="15"
          class="flex-1 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
          @input="emit('update:totalTime', Number(($event.target as HTMLInputElement).value))"
        >
        <div class="w-20 text-center text-xl font-bold">
          {{ formatDuration(totalTime) }}
        </div>
      </div>
    </div>

    <div v-if="stats && playerCount >= 3" class="bg-white/10 rounded-xl p-4">
      <h3 class="text-lg font-bold mb-3">Расчёт турнира</h3>
      <div class="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span class="text-white/60">Раундов:</span>
          <span class="font-bold ml-2">{{ stats.rounds }}</span>
        </div>
        <div>
          <span class="text-white/60">Слотов:</span>
          <span class="font-bold ml-2">{{ stats.totalSlots }}</span>
        </div>
        <div>
          <span class="text-white/60">Всего матчей:</span>
          <span class="font-bold ml-2">{{ stats.totalMatches }}</span>
        </div>
        <div>
          <span class="text-white/60">Матчей на игрока:</span>
          <span class="font-bold ml-2">~{{ stats.matchesPerPlayer }}</span>
        </div>
        <div class="col-span-2">
          <span class="text-white/60">Общее время:</span>
          <span class="font-bold ml-2">{{ formatDuration(stats.totalTime) }}</span>
        </div>
      </div>
      <p v-if="timeMode === 'fixed_total'" class="text-xs text-white/50 mt-2">
        * Каждая пара играет {{ stats.rounds > 1 ? 'несколько раз' : '1 раз' }} за турнир
      </p>
    </div>
  </div>
</template>

<style scoped>
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: white;
  cursor: pointer;
}

input[type="range"]::-moz-range-thumb {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: white;
  cursor: pointer;
  border: none;
}
</style>
