<script lang="ts">
export default {
  name: "BackButton",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<script setup lang="ts">
defineProps<{
  disable?: string;
}>();

const emit = defineEmits<{
  (e: "action", i: void): void;
}>();

const onClick = () => {
  emit("action");
};
</script>

<template>
  <button
    class="inline-flex border-2 rounded-md border-black items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-1 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
    @click="() => onClick"
  >
    <slot></slot>
  </button>
</template>
