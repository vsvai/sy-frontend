<script lang="ts">
export default {
  name: "TheMainScreen",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<script setup lang="ts"></script>

<template>
  <div class="main-screen overflow-hidden bg-[#FBF7EE] dark:bg-gray-800 dark:text-white">
    <slot></slot>
    <TheNotify />
  </div>
</template>

<style>
.main-screen {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

/* Scroll bar stylings */

*::-webkit-scrollbar {
  width: 6px;
  height: 6px;
  display: none;
}

*:hover *::-webkit-scrollbar {
  display: block;
}

/* Track */
*::-webkit-scrollbar-track {
  background: #f1f1f1;
}

/* Handle */
*::-webkit-scrollbar-thumb {
  background: #0f0f0f;
  /* background: #d1d5db; */
  border-radius: 5px;
}

/* Handle on hover */
*::-webkit-scrollbar-thumb:hover {
  background: #555;
}
</style>
