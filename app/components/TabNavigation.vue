<script setup lang="ts">
interface Tab {
  id: string
  label: string
  icon: string
}

const props = defineProps<{
  tabs: Tab[]
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function selectTab(tabId: string) {
  emit('update:modelValue', tabId)
}
</script>

<template>
  <div class="flex gap-2 mb-5 flex-wrap justify-center">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      class="tab"
      :class="{ active: modelValue === tab.id }"
      @click="selectTab(tab.id)"
    >
      {{ tab.icon }} {{ tab.label }}
    </button>
  </div>
</template>
