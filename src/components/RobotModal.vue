<script setup lang="ts">
import type { Ref } from "vue";

let {issubmitted} = defineProps<{
  subheading?: string;
  issubmitted: Boolean;
  buttonClass?: string;
  disable?: boolean;
}>();

const emit = defineEmits<{
  (e: "open"): void;
}>();
const viewModal: Ref<Boolean> = ref(false);
// const openModal = () => {
//   viewModal.value = true;
// };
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

  <!-- Main modal -->
  <dialog
    v-if="viewModal"
    id="deleteModal"
    tabindex="-1"
    aria-hidden="true"
    class="fixed top-0 m-0 left-0 bg-black bg-opacity-50 right-0 z-1000 flex items-center justify-center w-screen overflow-x-hidden overflow-y-auto md:inset-0 h-screen md:h-auto"
  >
    <div
      class="relative p-4 w-full max-w-[84rem] max-h-[90vh] md:h-auto flex items-center justify-center"
    >
      <!-- Modal content -->
      <div
        class="relative w-full p-4 text-center bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5"
      >
        <button
          type="button"
          class="text-gray-400 absolute top-2.5 right-2.5 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white"
          data-modal-toggle="deleteModal"
          @click="closeModal"
        >
          <svg
            aria-hidden="true"
            class="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fill-rule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clip-rule="evenodd"
            ></path>
          </svg>
          <span class="sr-only">Close modal</span>
        </button>
        <div class="mb-4"></div>
        <p class="mb-4 m-1 text-left text-gray-500 dark:text-gray-300 font-xs">
          <slot></slot>
        </p>
      </div>
    </div>
  </dialog>
</template>
