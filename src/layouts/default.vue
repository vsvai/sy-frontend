<script setup lang="ts"></script>

<script lang="ts">
export default {
  name: "DefaultPage",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <div class="static flex w-full h-full">
    <SideBar />
    <!-- container -->

    <TheMainScreen>
      <NavBar />
      <div class="flex flex-col w-full h-full overflow-hidden">
        <RouterView />
        <!-- <TheFooter /> -->
      </div>
    </TheMainScreen>
  </div>
</template>
