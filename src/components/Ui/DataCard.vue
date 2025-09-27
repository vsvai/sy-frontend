<script setup lang="ts">
const props = defineProps<{
  title: string;
  subtitle: string;
  checkbox: boolean;
  data: any;
  isSelected: boolean;
  onClick: () => void;
}>();
const emit = defineEmits<{
  (e: "selected", selected: string): void;
}>();

const onClick = () => {
  emit("selected", props.data.id);
};

// const randomColor = () => {
//   const colors = [
//     "bg-red-100",
//     "bg-yellow-100",
//     "bg-green-100",
//     "bg-blue-100",
//     "bg-indigo-100",
//     "bg-purple-100",
//     "bg-pink-100",
//   ];
//   return colors[Math.floor(Math.random() * colors.length)];
// };
</script>

<script lang="ts">
export default {
  name: "DataCard",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <!-- :class="randomColor()" -->
  <article
    class="rounded-lg bg-#fdb534 border border-gray-100 p-6 min-w-[19rem] max-w-[19rem] group relative cursor-default shadow-md hover:shadow-xl transition-shadow duration-300 ease-in-out dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400  border !border-black">
    <div class="flex items-center justify-between">
      <div class="grid space-y-2 cursor-pointer">
        <label :for="`vertical-checkbox-checked-in-form-${data.id}`"
          class="max-w-xs flex gap-4 block w-full cursor-pointer rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400">
          <input type="checkbox"
            class="shrink-0 mt-0.5 w-4 h-4 border-gray-100 rounded text-blue-600 pointer-events-none focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:checked:bg-blue-500 dark:checked:border-blue-500 dark:focus:ring-offset-gray-800"
            :id="`vertical-checkbox-checked-in-form-${data.id}`" @click="onClick" :checked="isSelected" />
          <div>
            <p class="text-sm text-gray-500 truncate w-44">({{ subtitle }})</p>

            <p class="text-xl font-medium text-gray-900 truncate w-44">
              {{ title }}
            </p>
          </div>
        </label>
      </div>
      <span :id="`hs-basic-collapse-${data.id}`" :data-hs-collapse="`#hs-basic-collapse-heading-${data.id}`"
        class="rounded-full group group-hover:bg-slate-100 p-3 text-blue-600 cursor-pointer">
        <svg :class="`hs-basic-collapse-${data.id}-active:rotate-180 text-black w-3 h-3 rotate-180`" viewBox="0 0 16 16"
          fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M2 5L8.16086 10.6869C8.35239 10.8637 8.64761 10.8637 8.83914 10.6869L15 5" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" />
        </svg>
      </span>
    </div>

    <div class="mt-1 flex gap-1" :class="data.is_active ? 'text-green-600' : 'text-red-600'">
      <svg v-if="data.is_active" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24"
        stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
      <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24"
        stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
      </svg>

      <p class="flex gap-2 text-xs">
        <span class="font-medium">
          {{ data.is_active ? "Active" : "Offline" }}
        </span>

        <span class="text-gray-500">
          {{ new Date(data.updated_at).toLocaleString() }}
        </span>
      </p>
    </div>
    <div :id="`hs-basic-collapse-heading-${data.id}`"
      class="hs-collapse hidden w-72 overflow-hidden transition-[height] duration-300"
      :aria-labelledby="`hs-basic-collapse-${data.id}`">
      <div class="mt-5">
        <p v-for="i in Object.keys(data)" :key="i" class="text-gray-500 dark:text-gray-400 text-xs">
          {{ i }} : {{ data[i] }}
        </p>
      </div>
    </div>
  </article>
</template>
