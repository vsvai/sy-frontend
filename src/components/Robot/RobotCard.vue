<script setup lang="ts">
import type { Robot } from "~/models";
import {useQuery} from "@tanstack/vue-query";
import { storeToRefs } from "pinia";
import {fetchBlock} from "../../service/api";

const blockStore=useBlockStore();

const {blocks}=storeToRefs(blockStore);

const props = defineProps<{
  robot: Robot;
  isSelected: boolean;
  onClick: () => void;
}>();
const emit = defineEmits<{
  (e: "selected", selected: string): void;
}>();



const onClick = () => {
  emit("selected", props.robot.id);
};

const { data: block} = useQuery(
  ["block", props.robot.blockId],
  async () => fetchBlock(props.robot.blockId),
  {
    enabled: !!props.robot.blockId && blocks.value?.length < 1,
  }
);
const blockName = computed(()=>{
console.log(blocks.value);
if(blocks.value?.length>0){
  return blocks.value.find((b) => b.id === props.robot.blockId)?.name;
}
if(block.value){
 return block.value.name;
}
return "";
});
</script>

<script lang="ts">
export default {
  name: "RobotCard",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <article
    class="rounded-lg border border-gray-100 bg-white p-6 min-w-72 group relative cursor-default shadow-md hover:shadow-xl transition-shadow duration-300 ease-in-out dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400"
  >
    <div class="flex items-center justify-between">
      <div class="grid space-y-2 cursor-pointer">
        <label
          :for="`vertical-checkbox-checked-in-form-${robot.id}`"
          class="max-w-xs flex gap-4 block w-full cursor-pointer bg-white rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400"
        >
          <input
            type="checkbox"
            class="shrink-0 mt-0.5 w-4 h-4 border-gray-200 rounded text-blue-600 pointer-events-none focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:checked:bg-blue-500 dark:checked:border-blue-500 dark:focus:ring-offset-gray-800"
            :id="`vertical-checkbox-checked-in-form-${robot.id}`"
            @click="onClick"
            :checked="isSelected"
          />
          <div>
            <p class="text-sm text-gray-500">
              {{ robot.deviceEUI }} ({{blockName}})
            </p>

            <p class="text-xl font-medium text-gray-900">
              {{ robot.name }} ({{ robot.panels_count }})
            </p>
          </div>
        </label>
      </div>
      <span
        :id="`hs-basic-collapse-${robot.id}`"
        :data-hs-collapse="`#hs-basic-collapse-heading-${robot.id}`"
        class="rounded-full group group-hover:bg-slate-100 p-3 text-blue-600 cursor-pointer"
      >
        <svg
          :class="`hs-basic-collapse-${robot.id}-active:rotate-180 text-black w-3 h-3 rotate-180`"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M2 5L8.16086 10.6869C8.35239 10.8637 8.64761 10.8637 8.83914 10.6869L15 5"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
      </span>
    </div>

    <div
      class="mt-1 flex gap-1"
      :class="robot.is_active ? 'text-green-600' : 'text-red-600'"
    >
      <svg
        v-if="robot.is_active"
        xmlns="http://www.w3.org/2000/svg"
        class="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
        />
      </svg>
      <svg
        v-else
        xmlns="http://www.w3.org/2000/svg"
        class="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"
        />
      </svg>

      <p class="flex gap-2 text-xs">
        <span class="font-medium">
          {{ robot.is_active ? "Active" : "Offline" }}
        </span>

        <span class="text-gray-500">
          {{ new Date(robot.updated_at).toLocaleString() }}
        </span>
      </p>
    </div>
    <div
      :id="`hs-basic-collapse-heading-${robot.id}`"
      class="hs-collapse hidden w-72 overflow-hidden transition-[height] duration-300"
      :aria-labelledby="`hs-basic-collapse-${robot.id}`"
    >
      <div class="mt-5">
        <p class="text-gray-500 dark:text-gray-400 text-xs">
          Device EUI : {{ robot.deviceEUI }} <br />
          Brush Speed : {{ robot.brush_speed }}<br />
          Drive Speed : {{ robot.drive_speed }} <br />
          Start Timings :
          {{
            robot.start_timings
              .map((time) => {
                if (time !== -1) {
                  return String(time)
                    .slice(0, 2)
                    .concat(":")
                    .concat(String(time).slice(2, 4));
                } else {
                  return "N/A";
                }
              })
              .join(", ")
          }}
          <br />
          Updated At : {{ new Date(robot.updated_at).toLocaleString() }}<br />
          Created At: {{ new Date(robot.created_at).toLocaleString() }}
        </p>
      </div>
    </div>
  </article>
</template>
