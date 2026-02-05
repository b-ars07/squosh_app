<script setup lang="ts">
import { useSquashRules } from '~/composables/useSquashRules'
import { useTournamentStore } from '~/stores/tournament'

const props = defineProps<{
  court: 'court1' | 'court2'
  slot: number
  player1: string
  player2: string
}>()

const store = useTournamentStore()
const { validateScore, hasScore } = useSquashRules()

const score1 = ref(0)
const score2 = ref(0)
const isSaving = ref(false)

const matchId = computed(() => store.getMatchId(props.court, props.slot))

watch(() => store.matchResults[matchId.value], (result) => {
  if (result) {
    score1.value = result.score1
    score2.value = result.score2
  } else {
    score1.value = 0
    score2.value = 0
  }
}, { immediate: true, deep: true })

const validation = computed(() => 
  validateScore(score1.value, score2.value, props.player1, props.player2)
)

const inputClass = computed(() => {
  if (isSaving.value) return 'saving'
  if (!hasScore(score1.value, score2.value)) return ''
  return validation.value.isValid ? 'valid' : 'invalid'
})

let saveTimeout: ReturnType<typeof setTimeout> | null = null

async function onInput() {
  if (saveTimeout) {
    clearTimeout(saveTimeout)
  }

  saveTimeout = setTimeout(async () => {
    await saveScore()
  }, 300)
}

async function saveScore() {
  if (score1.value === 0 && score2.value === 0) {
    const existingResult = store.matchResults[matchId.value]
    if (existingResult) {
      isSaving.value = true
      try {
        await store.clearMatchResult(props.court, props.slot)
      } catch (e) {
        console.error('Failed to clear result:', e)
      } finally {
        isSaving.value = false
      }
    }
    return
  }

  if (validation.value.isValid && validation.value.winner) {
    isSaving.value = true
    try {
      await store.setMatchResult(
        props.court,
        props.slot,
        score1.value,
        score2.value,
        validation.value.winner
      )
    } catch (e) {
      console.error('Failed to save result:', e)
    } finally {
      isSaving.value = false
    }
  }
}
</script>

<template>
  <div>
    <div class="flex items-center justify-center gap-1 my-1">
      <input
        v-model.number="score1"
        type="number"
        class="score-input"
        :class="inputClass"
        placeholder="0"
        inputmode="numeric"
        min="0"
        max="99"
        :disabled="isSaving"
        @input="onInput"
      >
      <span class="font-bold">:</span>
      <input
        v-model.number="score2"
        type="number"
        class="score-input"
        :class="inputClass"
        placeholder="0"
        inputmode="numeric"
        min="0"
        max="99"
        :disabled="isSaving"
        @input="onInput"
      >
    </div>
    <div
      v-if="isSaving"
      class="text-[10px] mt-0.5 leading-tight text-center text-white/60"
    >
      Сохранение...
    </div>
    <div
      v-else-if="validation.statusText"
      class="text-[10px] mt-0.5 leading-tight text-center"
      :class="{
        'text-green-400': validation.statusType === 'valid',
        'text-orange-400': validation.statusType === 'invalid'
      }"
    >
      {{ validation.statusText }}
    </div>
  </div>
</template>

<style scoped>
.score-input.saving {
  opacity: 0.5;
}
</style>
