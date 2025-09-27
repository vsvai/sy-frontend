<script setup lang="ts">
import type { Ref } from "vue";
const props = defineProps<{
  headings: string[];
}>();

const selected: Ref<string> = ref("");

onMounted(() => {
  selected.value = props.headings[0];
});
const handleSelected = (heading) => {
  selected.value = heading;
};
</script>

<script lang="ts">
export default {
  name: "TheTabs",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <!-- <div class="p-2 m-2 bg-white rounded-sm shadow-lg min-h-96 h-[90%] border-black border-2"> -->
  <div class="p-2 m-2 rounded-sm min-h-96 h-[90%]">
    <div class="mb-4 border-b border-gray-200 dark:border-gray-700">
      <ul id="myTab" class="flex flex-wrap -mb-px text-sm font-medium text-center" data-tabs-toggle="#myTabContent"
        role="tablist">
        <li v-for="heading in headings" :key="heading" class="mr-2 border-b-gray-800" :class="{
          'border-b-2': selected === heading || false,
          'border-transparent': selected !== heading || false,
        }" role="presentation">
          <button id="profile-tab"
            class="inline-block p-[5px] px-2 m-1 mb-2 uppercase bg-[#0000000D] hover:bg-gray-800 hover:text-white rounded-md rounded-t-lg shadow-sm"
            :class="{
              'bg-gray-800': selected === heading || false,
              'text-white': selected === heading || false,
            }" data-tabs-target="#profile" type="button" role="tab" aria-controls="profile" aria-selected="false"
            @click="() => {
              handleSelected(heading);
            }
              ">
            {{ heading }}
          </button>
        </li>
      </ul>
    </div>
    <div id="myTabContent">
      <div class="" v-for="heading in headings" :key="`${heading}slot`">
        <div v-show="heading === selected">
          <slot :name="heading"></slot>
        </div>
      </div>
    </div>
  </div>
</template>
