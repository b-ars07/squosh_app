<script setup lang="ts">
const props = defineProps<{
  modelValue: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

const newPlayerName = ref('')

const players = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

function addPlayer() {
  const name = newPlayerName.value.trim()
  if (name && !players.value.includes(name)) {
    players.value = [...players.value, name]
    newPlayerName.value = ''
  }
}

function removePlayer(index: number) {
  players.value = players.value.filter((_, i) => i !== index)
}

function updatePlayerName(index: number, newName: string) {
  const updated = [...players.value]
  updated[index] = newName
  players.value = updated
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    addPlayer()
  }
}
</script>

<template>
  <div class="space-y-4">
    <h3 class="text-lg font-bold">Игроки ({{ players.length }})</h3>
    
    <!-- Players list -->
    <div class="space-y-2">
      <div
        v-for="(player, index) in players"
        :key="index"
        class="flex items-center gap-2"
      >
        <span class="w-6 text-center text-white/60">{{ index + 1 }}.</span>
        <input
          :value="player"
          type="text"
          class="flex-1 px-3 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:border-white/60"
          @input="updatePlayerName(index, ($event.target as HTMLInputElement).value)"
        >
        <button
          class="w-10 h-10 flex items-center justify-center rounded-lg bg-red-500/50 hover:bg-red-500/70 transition-colors"
          :disabled="players.length <= 3"
          :class="{ 'opacity-50 cursor-not-allowed': players.length <= 3 }"
          @click="removePlayer(index)"
        >
          ✕
        </button>
      </div>
    </div>

    <!-- Add player input -->
    <div class="flex items-center gap-2">
      <input
        v-model="newPlayerName"
        type="text"
        placeholder="Имя нового игрока"
        class="flex-1 px-3 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:border-white/60"
        @keydown="handleKeydown"
      >
      <button
        class="px-4 py-2 rounded-lg bg-green-500/50 hover:bg-green-500/70 transition-colors font-medium"
        @click="addPlayer"
      >
        + Добавить
      </button>
    </div>

    <p v-if="players.length < 3" class="text-yellow-300 text-sm">
      Минимум 3 игрока для турнира
    </p>
  </div>
</template>
