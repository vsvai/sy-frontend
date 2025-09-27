<script lang="ts">
export default {
  name: "Home",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<script setup lang="ts">
const router = useRouter();
router.push("dashboard");
// const { t } = useI18n();
</script>

<!-- component -->

<template>
    <div class="h-screen flex justify-center items-center">
      <div class="animate-pulse rounded-full">
          <div class="mx-auto">
              <div class="flex items-center justify-center">
                  <img src="/mainlogo.png" class="w-52 opacity-75"/>
              </div>
              <h1 class="text-3xl text-#c1f2b0">SudoYantra India</h1>
          </div>
      </div>
    </div>
</template>
