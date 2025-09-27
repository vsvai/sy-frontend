<script setup lang="ts">
import type { Ref } from "vue";

const { heading, button, issubmitted } = defineProps<{
  heading: string;
  subheading?: string;
  button?: string;
  issubmitted: Boolean;
  buttonClass?: string;
  disable?: boolean;
}>();

const emit = defineEmits<{
  (e: "open"): void;
}>();
const viewModal: Ref<Boolean> = ref(false);

const openModal = () => {
  viewModal.value = true;
};
const closeModal = () => {
  viewModal.value = false;
};

watchEffect(() => {
  viewModal.value = issubmitted;
  emit("open");
});
</script>

<script lang="ts">
export default {
  name: "FixedModal",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <div>
    <button v-if="button === 'Open'" id="deleteButton" data-modal-toggle="deleteModal" type="button" class="h-8" :class="buttonClass ||
      'text-sm font-semibold p-1 duration-300 hover:bg-gray-200 mb-4 rounded-lg'
      " :disabled="disable" @click="openModal">
      <!-- <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg> -->
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
      </svg>
    </button>
    <button v-else-if="button && button.length > 0" id="deleteButton" data-modal-toggle="deleteModal" type="button" class="h-8" :class="buttonClass ||
      'py-1 pr-6 pl-3 inline-flex justify-start-l items-center gap-x-2 text-sm font-medium rounded-lg border border-primary bg-white text-primary shadow-sm hover:bg-primary hover:text-white duration-200 focus:outline-none focus:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none dark:bg-neutral-800 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-700 dark:focus:bg-neutral-700'
      " :disabled="disable" @click="openModal">
      <!-- <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg> -->
      {{ button }}
    </button>
  </div>

  <!-- Main modal -->
  <dialog v-if="viewModal" id="deleteModal" tabindex="-1" aria-hidden="true"
    class="fixed top-0 m-0 left-0 bg-black bg-opacity-50 right-0 z-1000 flex items-center justify-center w-screen overflow-x-hidden overflow-y-auto md:inset-0 h-modal md:h-auto">
    <div class="relative p-4 w-full max-w-3xl h-screen md:h-auto flex items-center justify-center overflow-y-auto">
      <!-- Modal content -->
      <div class="relative w-full p-4 text-center bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5" >
        <button type="button"
          class="text-gray-400 absolute top-2.5 right-2.5 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white"
          data-modal-toggle="deleteModal" @click="closeModal">
          <svg aria-hidden="true" class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg">
            <path fill-rule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clip-rule="evenodd"></path>
          </svg>
          <span class="sr-only">Close modal</span>
        </button>
        <div class="mb-6 text-center">
          <h3 class="mb-2 text-xl font-bold text-gray-800 dark:text-gray-200">
            {{ heading }}
          </h3>
          <p class="text-gray-500">{{ subheading }}</p>
        </div>
        <p class="mb-4 m-1 text-left text-gray-500 dark:text-gray-300 font-xs overflow-x-auto scrollbar-hidden" :class="heading === 'Add Organization' || heading === 'Edit Organization' ? 'h-[70vh] overflow-y-auto scrollbar-hidden md:h-full' : ''">
          <slot></slot>
        </p>
      </div>
    </div>
  </dialog>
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
