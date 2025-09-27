<script lang="ts">
export default {
  name: "ToolTip",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<script setup lang="ts">
defineProps<{
  title?: string;
  position?: "top" | "bottom" | "left" | "right";
}>();
</script>

<template>
  <div class="group relative">
    <slot></slot>
    <span
      class="flex items-center w-full justify-center rounded-full bg-white px-2.5 py-0.5 group-hover:visible invisible absolute right:0"
      :class="{
        'top-0': position === 'top',
        'bottom-0': position === 'bottom',
        'left-0': position === 'left',
        'right-0': position === 'right',
      }"
    >
      {{ title }}
    </span>
  </div>
</template>
