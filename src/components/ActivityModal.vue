<script setup lang="ts">
import type { Ref } from "vue";
import FixedModal from "./FixedModal.vue";
// import useNotifyStore from "~/stores/notifyStore";
// const { setSuccess, setError } = useNotifyStore();
// const emit = defineEmits(['refetchBlocks']);
const { data } = defineProps<{
  data: Array<{ robot_id: string, message: string, type: string, message_decoded: object, error: string, timeStamp: boolean, createdAt: string }>;
}>();

const isSubmitted: Ref<Boolean> = ref(false);
const filter: Ref<string> = ref('all');


// const closeModal = () => {
//   //   onClose();
//   // emit('close');
// };

const filteredData = computed(() => {
  if (filter.value === 'all') return data;
  return data.filter(log => log.type === filter.value);
});

const isOpen = () => {
  isSubmitted.value = false;
};

</script>

<script lang="ts">
export default {
  name: "ActivityModal",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <FixedModal :issubmitted="isSubmitted" button="Open" heading="Activity" @open="isOpen">
    <div class="bg-white rounded-lg xl:w-2xl lg:w-2xl md:w-2xl w-full max-h-40vh h-40vh">
      <div class="overflow-x-auto scrollbar-hidden flex justify-between mb-4 text-gray-700">
        <button @click="filter = 'all'" :class="{ 'bg-gray-300': filter === 'all' }" class="py-2 px-4 rounded-md">All
          Logs</button>
        <button @click="filter = 'start_forced'" :class="{ 'bg-gray-300': filter === 'start_forced' }"
          class="py-2 px-4 rounded-md">Running Right</button>
        <button @click="filter = 'running-back'" :class="{ 'bg-gray-300': filter === 'running-back' }"
          class="py-2 px-4 rounded-md">Running Back</button>
        <button @click="filter = 'interrupt'" :class="{ 'bg-gray-300': filter === 'interrupt' }"
          class="py-2 px-4 rounded-md">Stopped</button>
      </div>
      <div class="overflow-y-auto max-h-35vh h-35vh">
        <ul class="">
          <li v-for="log in filteredData" :key="log.robot_id" class="mb-2">
            <div class="flex items-center">
              <div class="bg-gray-200 p-2 rounded-full mr-4 mb-2">
                <svg v-if="log.type === 'start_forced'" class="w-6 h-6 bg-gray-200 rounded-full" viewBox="0 0 24 24"
                  fill="gray-200" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z M14.5 9.5L9 15M10 9H14.6717C14.853 9 15 9.14703 15 9.32837V14"
                    stroke="green-500" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <svg v-if="log?.type === 'running-back'" class="w-6 h-6 rounded-full bg-gray-200" viewBox="0 0 24 24"
                  fill="gray-200" xmlns="http://www.w3.org/2000/svg">
                  <path opacity="0.1"
                    d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                    fill="#323232" />
                  <path
                    d="M12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21Z"
                    stroke="blue-500" stroke-width="2" />
                  <path d="M9.5 14.5L15 9" stroke="#323232" stroke-width="2" stroke-linecap="round"
                    stroke-linejoin="round" />
                  <path d="M14 15H9.32833C9.147 15 9 14.853 9 14.6716V10" stroke="#323232" stroke-width="2"
                    stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <svg v-if="log?.type === 'interrupt'" class="w-6 h-6 rounded-full bg-gray-200" viewBox="0 0 24 24"
                  fill="gray-200" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M5.63605 5.63603L18.364 18.364M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                    stroke="red-500" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </div>
              <div class="w-full flex justify-between">
                <div class="mb-2">
                  <div class="font-bold text-gray-800 capitalize">{{ log.type }}</div>
                  <div class="text-gray-600 text-sm">{{ new Date(log.createdAt).toTimeString() }} • {{
                    (log.message_decoded as any)?.temperature }}&deg;C</div>
                </div>
                <div class="text-gray-600 text-sm mb-2 mr-8">
                  <div class="mb-2 flex gap-2 items-center">
                    <svg class="h-4 w-4" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
                      <path class="success"
                        d="m 5 7 v 6 h 3 v -1 c 0 -0.53125 0.210938 -1.039062 0.585938 -1.414062 l 2.414062 -2.414063 v -1.171875 z m 0 0"
                        fill="green-500" />
                      <path
                        d="m 7 0 c -1 0 -1 1 -1 1 v 1 h -1 s -0.707031 -0.015625 -1.445312 0.355469 c -0.742188 0.371093 -1.554688 1.3125 -1.554688 2.644531 v 8 s -0.015625 0.707031 0.355469 1.449219 c 0.371093 0.738281 1.3125 1.550781 2.644531 1.550781 h 5 v -2 h -5 c -0.554688 0 -1 -0.445312 -1 -1 v -8 c 0 -0.554688 0.445312 -1 1 -1 h 6 c 0.554688 0 1 0.445312 1 1 v 2 h 2 v -2 c 0 -1.332031 -0.8125 -2.273438 -1.550781 -2.644531 c -0.742188 -0.371094 -1.449219 -0.355469 -1.449219 -0.355469 h -1 v -1 c 0 -1 -1 -1 -1 -1 z m 6 8 v 0.007812 c -0.265625 -0.003906 -0.519531 0.101563 -0.707031 0.285157 l -3 3 c -0.1875 0.1875 -0.292969 0.441406 -0.292969 0.707031 v 1 h 3.132812 l -0.964843 1.445312 c -0.105469 0.164063 -0.164063 0.359376 -0.160157 0.554688 h -0.007812 v 1 h 1 v -0.003906 c 0.265625 0 0.519531 -0.101563 0.707031 -0.289063 l 3 -3 c 0.1875 -0.1875 0.289063 -0.441406 0.289063 -0.707031 h 0.003906 v -1 h -3.128906 l 0.960937 -1.445312 c 0.109375 -0.164063 0.167969 -0.359376 0.167969 -0.554688 v -1 z m 0 0"
                        fill="green-700" />
                    </svg> <span class="text-3">{{ (log.message_decoded as any)?.battery_voltage }}V</span>
                  </div>
                  <div class="flex gap-1.3 items-center">
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="blue-600" data-name="025_SCIENCE" id="_025_SCIENCE"
                      xmlns="http://www.w3.org/2000/svg">
                      <path class="cls-1"
                        d="M11,17H3a1,1,0,0,1-1-1V4A1,1,0,0,1,3,3h8a1,1,0,0,1,0,2H4V15h7a1,1,0,0,1,0,2Z" />
                      <path class="cls-1" d="M11,9H3A1,1,0,0,1,3,7h8a1,1,0,0,1,0,2Z" />
                      <path class="cls-1" d="M11,13H3a1,1,0,0,1,0-2h8a1,1,0,0,1,0,2Z" />
                      <path class="cls-1" d="M7,17a1,1,0,0,1-1-1V4A1,1,0,0,1,8,4V16A1,1,0,0,1,7,17Z" />
                      <path class="cls-1" d="M11,22H8a1,1,0,0,1,0-2h2V4a1,1,0,0,1,2,0V21A1,1,0,0,1,11,22Z" />
                      <path class="cls-1"
                        d="M16.5,18a1,1,0,0,1-.82-1.57L18.08,13H15.5a1,1,0,0,1-.89-.54,1,1,0,0,1,.07-1l3.5-5a1,1,0,0,1,1.64,1.14L17.42,11H20a1,1,0,0,1,.89.54,1,1,0,0,1-.07,1l-3.5,5A1,1,0,0,1,16.5,18Z" />
                    </svg>
                    <span class="text-3">{{ (log.message_decoded as any)?.panel_voltage }}V</span>
                  </div>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>

  </FixedModal>
</template>
<style>
  .scrollbar-hidden::-webkit-scrollbar {
    display: none; /* Hide scrollbar for Chrome, Safari, and Opera */
  }

  .scrollbar-hidden {
    -ms-overflow-style: none; /* Hide scrollbar for Internet Explorer and Edge */
    scrollbar-width: none; /* Hide scrollbar for Firefox */
  }
</style>
