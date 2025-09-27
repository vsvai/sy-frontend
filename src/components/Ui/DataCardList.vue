<script setup lang="ts">
import type { ComputedRef, Ref } from "vue";
import type { TableData } from "~/models";

const props = defineProps<{
  data: any[];
  title: string;
  subtitle: string;
}>();

const emit = defineEmits<{
  (e: "selected", selected: string[]): void;
}>();

const filterOption = {
  latest: "Latest",
  oldest: "Oldest",
  asc: "Ascending",
  dsc: "Descending",
  active: "Active",
};
const searchField: Ref<string> = ref("");
const filterField: Ref<string> = ref("");
const openFilter: Ref<Boolean> = ref(false);

const handleToggleFilter = () => {
  openFilter.value = !openFilter.value;
};

const searchValue = (e) => {
  searchField.value = e.target.value;
};
const selectingRobot: Ref<string[]> = ref([]);

const handleSelect = (id: string) => {
  if (selectingRobot.value.includes(id)) {
    selectingRobot.value = selectingRobot.value.filter((item) => item !== id);
  } else {
    selectingRobot.value = [...selectingRobot.value, id];
  }

  emit("selected", selectingRobot.value);
};

const handleSelectAll = () => {
  if (selectingRobot.value.length === props.data.length) {
    selectingRobot.value = [];
  } else {
    selectingRobot.value = props.data.map(({ id }) => id);
  }
  emit("selected", selectingRobot.value);
};

const filterData: ComputedRef<TableData[]> = computed(() => {
  if (!props.data) return [];
  let results = props.data;

  // for search values
  results = results.filter(({ name }) => {
    return name.toUpperCase()?.includes(searchField.value.toUpperCase());
  });

  if (filterField.value === "latest") {
    results = results.sort((a, b) => (b.created_at > a.created_at ? -1 : 1));
  }
  if (filterField.value === "oldest") {
    results = results.sort((a, b) => (b.created_at > a.created_at ? 1 : -1));
  }
  if (filterField.value === "asc") {
    results = results.sort((a, b) =>
      a.name.toUpperCase() > b.name.toUpperCase() ? -1 : 1
    );
  }
  if (filterField.value === "dsc") {
    results = results.sort((a, b) =>
      a.name.toUpperCase() > b.name.toUpperCase() ? 1 : -1
    );
  }
  if (filterField.value === "active") {
    results = results.filter(({ is_active }) => {
      return is_active;
    });
  }
  return results.reverse();
});
</script>

<script lang="ts">
export default {
  name: "RobotCardList",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <!-- filters -->
  <div class="flex items-center justify-start p-2 bg-white dark:bg-gray-900">
    <div class="flex w-full gap-4 justify-start items-center">
      <label
        for="`vertical-checkbox-checked-in-form`"
        class="block cursor-pointer bg-white rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400"
      >
        <input
          type="checkbox"
          class="shrink-0 mt-0.5 w-4 h-4 border-gray-200 rounded text-blue-600 pointer-events-none focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:checked:bg-blue-500 dark:checked:border-blue-500 dark:focus:ring-offset-gray-800"
          id="`vertical-checkbox-checked-in-form`"
          @click="handleSelectAll"
        />
      </label>

      <div class="relative">
        <button
          id="dropdownActionButton"
          data-dropdown-toggle="dropdownAction"
          class="inline-flex items-center text-gray-500 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 focus:ring-4 focus:ring-gray-200 font-medium rounded-lg text-sm px-3 py-1.5 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:border-gray-600 dark:focus:ring-gray-700"
          type="button"
          @click="handleToggleFilter"
        >
          <span class="sr-only">Filter button</span>
          Sort & Filter
          <svg
            class="w-3 h-3 ml-2"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M19 9l-7 7-7-7"
            ></path>
          </svg>
        </button>
        <!-- Dropdown menu -->
        <div
          id="dropdownAction"
          :class="{ hidden: !openFilter || false }"
          class="absolute z-10 bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700 dark:divide-gray-600"
          @mouseleave="handleToggleFilter"
        >
          <ul
            class="py-1 text-sm text-gray-700 dark:text-gray-200"
            aria-labelledby="dropdownActionButton"
          >
            <li
              v-for="(filterby, index) in Object.keys(filterOption)"
              :key="filterby"
            >
              <a
                class="block flex justify-between px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                :class="{
                  'bg-gray-200 text-black': filterField === filterby || false,
                }"
                @click="() => (filterField = filterby)"
              >
                {{ filterOption[filterby] }}

                <span v-if="index % 2 === 0">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-4 h-4"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M12 19.5v-15m0 0l-6.75 6.75M12 4.5l6.75 6.75"
                    />
                  </svg>
                </span>
                <span v-else>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-4 h-4"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M12 4.5v15m0 0l6.75-6.75M12 19.5l-6.75-6.75"
                    />
                  </svg>
                </span>
              </a>
            </li>
          </ul>
          <div class="py-1">
            <a
              class="block flex justify-between px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white"
              @click="() => (filterField = '')"
              >Clear
              <svg
                v-if="filterField.length > 0"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="w-4 h-4"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>

    <label for="table-search" class="sr-only">Search</label>
    <div class="relative">
      <div
        class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"
      >
        <svg
          class="w-5 h-5 text-gray-500 dark:text-gray-400"
          aria-hidden="true"
          fill="currentColor"
          viewBox="0 0 20 20"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fill-rule="evenodd"
            d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
            clip-rule="evenodd"
          ></path>
        </svg>
      </div>
      <input
        type="text"
        class="block p-2 pl-10 text-sm text-gray-900 border border-gray-300 rounded-lg w-80 bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
        placeholder="Search for device"
        @input="searchValue"
      />
    </div>
  </div>

  <!-- search -->

  <!-- cards -->
  <div
    class="flex justify-center flex-wrap w-full min-h-96 max-h-[60vh] overflow-y-auto p-2"
  >
    <div class="flex flex-wrap gap-4 w-full h-full">
      <div v-for="robot in filterData" :key="robot.id">
        <DataCard
          :data="robot"
          :is-selected="selectingRobot.includes(robot.id)"
          :title="robot[title]"
          :subtitle="robot[subtitle]"
          :on-click="
            () => {
              console.log('hello');
            }
          "
          @selected="handleSelect"
        />
      </div>
    </div>
  </div>
  <!-- loadmore -->
</template>
