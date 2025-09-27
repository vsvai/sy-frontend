<script setup lang="ts">

import type { Ref } from "vue";
import RobotModal from "./RobotModal.vue";
import { useQuery } from "@tanstack/vue-query";
import { fetchRobot } from "~/service/api";
import { formatDate } from "~/service/dateUtils";


const { robotId } = defineProps<{
    robotId: string;
}>();


// console.log(router.currentRoute.value.fullPath.split("/")[2]?.split("#")[0]);
// const robotId = router.currentRoute.value.fullPath.split("/")[2]?.split("#")[0];

const {
  isLoading,
  // error,
  data: robot,
  // refetch: refetchRobot,
} = useQuery(["robot", robotId], () => fetchRobot(robotId), {
  staleTime: 60000,
});

console.log(robot);


// defineProps is required for props to be typed
const emit = defineEmits(["dataRefetch"]);

const isSubmitted: Ref<Boolean> = ref(false);

const isOpen = () => {
  isSubmitted.value = true;
};



</script>

<script lang="ts">
export default {
  name: "RobotDetails",
};
</script>

<template>
  <RobotModal
    :issubmitted="isSubmitted"
    @open="isOpen"
  >
  <div class="w-full h-full">
    <ToolBar :heading="`Robot - ${robot?.name}` ?? '...'"></ToolBar>
    <div class="h-full overflow-y-auto">
      <div class="flex flex-col h-full gap-4 space-evenly">
        <!-- <TheTabs :headings="['devices']"> -->
          <!-- <template #devices> -->
            <div class="flex flex-col h-full gap-4 p-1 space-evenly">
              <div v-if="isLoading" class="h-[30rem]">
                <Loading />
              </div>
              <!-- Features -->
              <div v-if="!isLoading" class="max-w-[85rem] mx-auto rounded-xl">
                <!-- Grid -->
                <div class="grid gap-6 grid-cols-2 sm:gap-12 lg:grid-cols-4 lg:gap-8 my-6">
                  <!-- Stats -->
                  <div class="px-4 py-10 sm:px-6 lg:px-8 lg:py-14 bg-#c1f2b0 rounded-xl cursor-default hover:scale-105 duration-200 hover-shadow-lg shadow-gray-300">
                    <h4 class="text-lg sm:text-xl font-semibold text-gray-800 dark:text-neutral-200">Brush Speed</h4>
                    <p class="mt-2 sm:mt-3 text-4xl sm:text-6xl font-bold text-#66b741">{{ robot?.brush_speed }}</p>
                    <!-- <p class="mt-1 text-gray-500 dark:text-neutral-500">in fulfilling orders</p> -->
                  </div>
                  <!-- End Stats -->

                  <!-- Stats -->
                  <div class="px-4 py-10 sm:px-6 lg:px-8 lg:py-14 bg-#c1f2b0 rounded-xl cursor-default hover:scale-105 duration-200 hover-shadow-lg shadow-gray-300">
                    <h4 class="text-lg sm:text-xl font-semibold text-gray-800 dark:text-neutral-200">Drive Speed</h4>
                    <p class="mt-2 sm:mt-3 text-4xl sm:text-6xl font-bold text-#66b741">{{ robot?.drive_speed }}</p>
                    <!-- <p class="mt-1 text-gray-500 dark:text-neutral-500">partner with Preline</p> -->
                  </div>
                  <!-- End Stats -->

                  <!-- Stats -->
                  <div class="px-4 py-10 sm:px-6 lg:px-8 lg:py-14 bg-#c1f2b0 rounded-xl cursor-default hover:scale-105 duration-200 hover-shadow-lg shadow-gray-300">
                    <h4 class="text-lg sm:text-xl font-semibold text-gray-800 dark:text-neutral-200">Panels Count</h4>
                    <p class="mt-2 sm:mt-3 text-4xl sm:text-6xl font-bold text-#66b741">{{ robot?.panels_count }}</p>
                    <!-- <p class="mt-1 text-gray-500 dark:text-neutral-500">this year alone</p> -->
                  </div>
                  <div class="px-4 py-10 sm:px-6 lg:px-8 lg:py-14 bg-#c1f2b0 rounded-xl cursor-default hover:scale-105 duration-200 hover-shadow-lg shadow-gray-300">
                    <h4 class="text-lg sm:text-xl font-semibold text-gray-800 dark:text-neutral-200">Start Timing</h4>
                    <p class="mt-2 sm:mt-3 text-4xl sm:text-6xl font-bold text-#66b741">{{ robot?.start_timings[0] || '--' }}</p>
                    <!-- <p class="mt-1 text-gray-500 dark:text-neutral-500">this year alone</p> -->
                  </div>
                  <!-- End Stats -->
                </div>
                <!-- End Grid -->
              </div>
              <!-- End Features -->
               <!-- List -->
              <div v-if="!isLoading" class="space-y-3">
                <dl class="flex flex-col sm:flex-row gap-1">
                  <dt class="min-w-40">
                    <span class="block text-sm text-gray-500 dark:text-neutral-500">Robot Id: </span>
                  </dt>
                  <dd>
                    <ul>
                      <li class="me-1 after:content-[','] inline-flex items-center text-sm text-gray-800 dark:text-neutral-200">
                        {{robot?.id}}
                      </li>
                    </ul>
                  </dd>
                </dl>

                <dl class="flex flex-col sm:flex-row gap-1">
                  <dt class="min-w-40">
                    <span class="block text-sm text-gray-500 dark:text-neutral-500">Connection Type: </span>
                  </dt>
                  <dd>
                    <ul>
                      <li class="me-1 after:content-[','] inline-flex items-center text-sm text-gray-800 dark:text-neutral-200">
                        {{ robot?.connection_type || 'NA'}}
                      </li>
                    </ul>
                  </dd>
                </dl>

                <dl class="flex flex-col sm:flex-row gap-1">
                  <dt class="min-w-40">
                    <span class="block text-sm text-gray-500 dark:text-neutral-500">Created At: </span>
                  </dt>
                  <dd>
                    <ul>
                      <li class="me-1 after:content-[','] inline-flex items-center text-sm text-gray-800 dark:text-neutral-200">
                        {{ formatDate(robot?.created_at) }}
                        
                      </li>
                    </ul>
                  </dd>
                </dl>

                <dl class="flex flex-col sm:flex-row gap-1">
                  <dt class="min-w-40">
                    <span class="block text-sm text-gray-500 dark:text-neutral-500">Address: </span>
                  </dt>
                  <dd>
                    <ul>
                      <li class="me-1 after:content-[','] inline-flex items-center text-sm text-gray-800 dark:text-neutral-200">
                        {{robot?.address || 'NA'}}
                      </li>
                    </ul>
                  </dd>
                </dl>

                <dl class="flex flex-col sm:flex-row gap-1">
                  <dt class="min-w-40">
                    <span class="block text-sm text-gray-500 dark:text-neutral-500">Is Active: </span>
                  </dt>
                  <dd>
                    <ul>
                      <li class="me-1 after:content-[','] inline-flex items-center text-sm text-gray-800 dark:text-neutral-200">
                        {{robot?.is_active}}
                      </li>
                    </ul>
                  </dd>
                </dl>
              </div>
              <!-- End List -->
            </div>
      </div>
    </div>
  </div>
  </RobotModal>
</template>
