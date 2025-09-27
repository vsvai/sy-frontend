<script setup lang="ts">
import { useMutation, useQuery } from "@tanstack/vue-query";
import type { ComputedRef, Ref } from "vue";
import type { TableData } from "~/models";

import {
  // fetchMonitoringBots,
  sendRestartCommand,
  sendStartCommand,
  sendStopCommand,
  fetchBlocks,
  getLatestUpdate,
  // sendUpdateCommand,
} from "~/service/api";
import useNotifyStore from "~/stores/notifyStore";
import { useRobotStore } from "~/stores/robotStore";
import { storeToRefs } from "pinia";
import RobotDetails from "./RobotDetails.vue";
import { formatDate } from "~/service/dateUtils";
interface DataPoint {
  id: string;
  type: string;
}

const props = defineProps({
  columns: {
    type: Array<string>,
    required: true,
  },
  data: {
    type: Array<TableData>,
    required: true,
  },
  actions: {
    type: Array<string>,
    required: false,
  },
  loading: {
    type: Boolean,
    required: true,
  },
  onAction: {
    type: Array<Function>,
    required: true,
  },
  disableTick: {
    type: Boolean,
    required: false,
    default: false,
  },
  disableFilter: {
    type: Boolean,
    required: false,
    default: false,
  },
  blocks: {
    type: Array<string>,
    default: [],
  },
  outerHeight: {
    type: String,
    default: "h-[72vh]",
  },
  hasNameClick: {
    type: Boolean,
    default: false,
  }
});

const emit = defineEmits<{
  (e: "clicked", { id, type }: DataPoint): void;
  (e: "selected", selected: string[]): void;
  (e: "name-clicked", id: string): void;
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
const blockField: Ref<string> = ref("");

const buttonClick = ({ id, type }: DataPoint) => {
  emit("clicked", { id, type });
};

const selectingRobot: Ref<string[]> = ref([]);
const selectedRobot: Ref<string[]> = ref([]);
const handleSelect = (id: string) => {
  if (selectingRobot.value.includes(id)) {
    selectingRobot.value = selectingRobot.value.filter((item) => item !== id);
    // console.log(selectingRobot.value);
  } else {
    selectedRobot.value = [];
    selectingRobot.value = [...selectingRobot.value, id];
    console.log(selectingRobot.value);
    console.log(selectingRobot.value.length);
    console.log(id);
    selectedRobot.value.push(id);
  }

  emit("selected", selectingRobot.value);
};
// const handleSelect = (id: string) => {
//   if (selectedRobots.value.includes(id)) {
//     selectedRobots.value = selectedRobots.value.filter((robotId) => robotId !== id);
//   } else {
//     selectedRobots.value.push(id);
//   }
// };

const handleSelectAll = () => {
  
  if (selectingRobot.value.length === props.data.length) {
    selectingRobot.value = [];
  } else {
    selectingRobot.value = props.data.map(({ id }) => id);
  }
  emit("selected", selectingRobot.value);

};

const openFilter: Ref<Boolean> = ref(false);
const openBlock: Ref<Boolean> = ref(false);

const handleToggleFilter = () => {
  openFilter.value = !openFilter.value;
};

const handleToggleBlock = () => {
  openBlock.value = !openBlock.value;
};

const filterData: ComputedRef<TableData[]> = computed(() => {
  let results = props.data;

  // for search values
  results = results.filter(({ name }) => {
    return name?.toUpperCase().includes(searchField.value.toUpperCase());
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
  if (blockField.value.length > 0) {
    results = results.filter(({ block }) => block === blockField.value);
  }
  return results.reverse();
});

const searchValue = (e) => {
  searchField.value = e.target.value;
};

const analyticsStore = useAnalyticsStore();
const { realTimeAnalytics } = storeToRefs(analyticsStore);

const { setAlert } = useNotifyStore();

watch(realTimeAnalytics.value, (value) => {
  console.log(value, "analytics");
});
const { getRobots } = useRobotStore();
const { selectedOrganization } = storeToRefs(useAuthStore());

const { data: blocks } = useQuery({
  queryKey: ["blockData", selectedOrganization.value],
  queryFn: () => fetchBlocks(selectedOrganization.value ?? ''),
  staleTime: 60000,
  refetchOnMount: false,
  enabled: !!selectedOrganization.value,
  refetchOnWindowFocus: false,
});

const roboId = ref('');
const showUpdate = ref(true);
const showLatestUpdate = (id) => {
  roboId.value = id;
  console.log(roboId.value);
  
};


const {
  data: robots,
  refetch,
} = useQuery({
  queryKey: ["robots", selectedOrganization.value],
  queryFn: () => getRobots(selectedOrganization.value ?? ''),
  staleTime: 60000,
  refetchOnWindowFocus: false,
  enabled: !!selectedOrganization.value,
  onSuccess: (e) => {
    // console.log(e);
    // refetchBlocks();
  },
});

interface DataPoint {
  id: string;
  type: string;
}


const selectedRobots: Ref<string[]> = ref([]);

const { mutate: mutateStart, isLoading: loadingStart } = useMutation(
  sendStartCommand,
  {
    onSuccess: (e) => {
      refetch();
      // refetchMonitoringBot();
    },
  }
);
watch(loadingStart, async (newVal) => {
  if (newVal) {
    setAlert("Sending Start Command");
  }
  else setTimeout(() => setAlert(null), 1000);
});

const { mutate: mutateStop, isLoading: loadingStop } = useMutation(
  sendStopCommand,
  {
    onSuccess: (e) => {
      refetch();
      // refetchMonitoringBot();
    },
  }
);

watch(loadingStop, async (newVal) => {
  if (newVal) setAlert("Sending Stop Command");
  else setTimeout(() => setAlert(null), 1000);
});

const { mutate: mutateRestart, isLoading: loadingRestart } = useMutation(
  sendRestartCommand,
  {
    onSuccess: (e) => {
      console.log(e);

      refetch();
      // refetchMonitoringBot();
    },
  }
);

watch(loadingRestart, async (newVal) => {
  if (newVal) setAlert("Sending Restart Command");
  else setTimeout(() => setAlert(null), 1000);
});
// let showModal = ref(false);
// const selectedRobotId = ref('');
// const showDetail = (row) => {
//   showModal.value = !showModal.value;
//   selectedRobotId.value = row.id;
//   console.log(row.id);
// }
</script>

<script lang="ts">
export default {
  name: "TheTable",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <div class="relative w-full px-1 shadow-md bg-white sm:rounded-md border-2 border-black shadow-lg pb-6"
    :class="outerHeight">
    <div v-if="!disableFilter" class="flex flex-wrap items-center justify-between py-3 px-4 bg-white dark:bg-gray-900">
      <div class="flex flex-wrap items-center gap-4">
        <!-- Sort & Filter Button -->
        <div class="relative">
          <button id="dropdownActionButton" data-dropdown-toggle="dropdownAction"
            class="inline-flex items-center text-gray-500 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 focus:ring-4 focus:ring-gray-200 rounded-lg text-sm px-3 py-1.5 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:border-gray-600 dark:focus:ring-gray-700"
            type="button" @click="handleToggleFilter">
            <span class="sr-only">Filter button</span>
            Sort & Filter
            <svg class="w-3 h-3 ml-2" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
            </svg>
          </button>
          <!-- Dropdown menu -->
          <div id="dropdownAction" :class="{ hidden: !openFilter || false }"
            class="absolute z-10 bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700 dark:divide-gray-600"
            @mouseleave="handleToggleFilter">
            <ul class="py-1 text-sm text-gray-700 dark:text-gray-200" aria-labelledby="dropdownActionButton">
              <li v-for="(filterby, index) in Object.keys(filterOption)" :key="filterby">
                <a class="block flex justify-between px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                  :class="{
                    'bg-gray-200 text-black': filterField === filterby || false,
                  }" @click="() => (filterField = filterby)">
                  {{ filterOption[filterby] }}
                  <span v-if="index % 2 === 0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                      stroke="currentColor" class="w-4 h-4">
                      <path stroke-linecap="round" stroke-linejoin="round"
                        d="M12 19.5v-15m0 0l-6.75 6.75M12 4.5l6.75 6.75" />
                    </svg>
                  </span>
                  <span v-else>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                      stroke="currentColor" class="w-4 h-4">
                      <path stroke-linecap="round" stroke-linejoin="round"
                        d="M12 4.5v15m0 0l6.75-6.75M12 19.5l-6.75-6.75" />
                    </svg>
                  </span>
                </a>
              </li>
            </ul>
            <div class="py-1">
              <a class="block flex justify-between px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white"
                @click="() => (filterField = '')">Clear
                <svg v-if="filterField.length > 0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                  stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <!-- Block Button -->
        <div v-if="data[0] && Object.keys(data[0]).includes('block')" class="relative">
          <button id="dropdownActionButton2" data-dropdown-toggle="dropdownAction2"
            class="inline-flex items-center text-gray-500 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 focus:ring-4 focus:ring-gray-200 font-medium rounded-lg text-sm px-3 py-1.5 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:border-gray-600 dark:focus:ring-gray-700"
            type="button" @click="handleToggleBlock">
            <span class="sr-only">Block Filter button</span>
            Block
            <svg class="w-3 h-3 ml-2" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
            </svg>
          </button>
          <!-- Dropdown menu -->
          <div id="dropdownAction2" :class="{ hidden: !openBlock || false }"
            class="absolute z-10 bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700 dark:divide-gray-600"
            @mouseleave="handleToggleBlock">
            <ul class="py-1 text-sm text-gray-700 dark:text-gray-200" aria-labelledby="dropdownActionButton2">
              <li v-for="(block, index) in blocks" :key="block">
                <a class="block flex justify-between px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                  :class="{
                    'bg-gray-200 text-black': blockField === block || false,
                  }" @click="() => (blockField = block)">
                  {{ block.name }}
                  <span v-if="index % 2 === 0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                      stroke="currentColor" class="w-4 h-4">
                      <path stroke-linecap="round" stroke-linejoin="round"
                        d="M12 19.5v-15m0 0l-6.75 6.75M12 4.5l6.75 6.75" />
                    </svg>
                  </span>
                  <span v-else>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                      stroke="currentColor" class="w-4 h-4">
                      <path stroke-linecap="round" stroke-linejoin="round"
                        d="M12 4.5v15m0 0l6.75-6.75M12 19.5l-6.75-6.75" />
                    </svg>
                  </span>
                </a>
              </li>
            </ul>
            <div class="py-1">
              <a class="block flex justify-between px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white"
                @click="() => (blockField = '')">Clear
                <svg v-if="blockField.length > 0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                  stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Search Input -->
      <label for="table-search" class="sr-only">Search</label>
      <div class="relative lg:mt-0 md:mt-0 xl:mt-0 mt-2">
        <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <svg class="w-5 h-5 text-gray-500 dark:text-gray-400" aria-hidden="true" fill="currentColor"
            viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path fill-rule="evenodd"
              d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
              clip-rule="evenodd"></path>
          </svg>
        </div>
        <input type="text"
          class="block p-2 pl-10 text-sm text-gray-900 border border-gray-300 rounded-lg w-full sm:w-80 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          placeholder="Search for device" @input="searchValue" />
      </div>
    </div>
    <!-- <RobotDetails v-if="showModal" :robot-id="selectedRobotId" @data-refetch="() => {
      refetch();
      // refetchMonitoringBot();
    }
      " /> -->
    <div v-if="loading" class="h-full">
      <Loading />
    </div>
    <div v-else class="h-[90%] overflow-x-auto scrollbar-hidden">
      <table v-if="data.length > 0" class="w-full text-sm text-left text-gray-500 dark:text-gray-400">
        <thead class="text-xs text-gray-800 uppercase bg-gray-100 dark:bg-gray-700 dark:text-gray-400">
          <tr>
            <th v-if="!disableTick" scope="col" class="p-4">
              <div class="flex items-center">
                <input id="checkbox-all-search" type="checkbox" @change="() => handleSelectAll()"
                  class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 dark:focus:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" />
                <label for="checkbox-all-search" class="sr-only">checkbox</label>
              </div>
            </th>
            <th v-else scope="col" class="p-4">
              <div class="flex items-center"></div>
            </th>
            <th v-for="column in columns" :key="column" scope="col" class="px-6 py-3"
              :class="{ 'w-[10rem]': column === 'state' }">
              {{ column }}
            </th>
            <th v-if="actions" scope="col" class="px-6 py-3">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, key) in filterData.reverse()" :key="`data${row.id}_${key}`"
            class="cursor-pointer bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
            <td v-if="!disableTick" class="w-4 p-4">
              <div class="flex items-center">
                <input id="checkbox-table-search-1" type="checkbox" @change="handleSelect(row.id)"
                  :checked="selectingRobot.includes(row.id)"
                  class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 dark:focus:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" />
                <label for="checkbox-table-search-1" class="sr-only">checkbox</label>
              </div>
            </td>
            <td v-else class="w-4 p-4">{{ key + 1 }}</td>
            <!-- <td class="w-4 p-4">{{ key }}</td> -->
            <td v-for="element in columns" :key="`${element}row${row.id}`"
              class="px-6 py-4 max-w-28 overflow-hidden truncate">
              <span v-if="element === 'is_active'">
                <span class="whitespace-nowrap rounded-full bg-green-100 px-2.5 py-0.5 text-sm text-green-700"
                  v-if="row[element]">
                  Live
                </span>
                <span class="whitespace-nowrap rounded-full bg-red-100 px-2.5 py-0.5 text-sm text-red-700" v-else>
                  Offline
                </span>
              </span>
              <span v-else-if="element === 'status'">
                <span class="whitespace-nowrap rounded-full bg-green-100 px-2.5 py-0.5 text-sm text-green-700"
                  v-if="row[element] === 'Live'">
                  Live
                </span>
                <span class="whitespace-nowrap rounded-full bg-red-100 px-2.5 py-0.5 text-sm text-red-700" v-else>
                  Offline
                </span>
              </span>
              <span v-else-if="element === 'name'" :class="{'hover:text-#66b741 cursor-pointer' : hasNameClick}" @click="hasNameClick && $emit('name-clicked', row.id)">{{ row[element]
                }}
                <span
                  class="flex items-center justify-center rounded-full bg-white px-2.5 py-0.5 group-hover:visible invisible absolute right:0">
                  <p class="whitespace-nowrap text-sm">{{ row[element] }}</p>
                </span>
              </span>
              <span v-else-if="element === 'start_timings'" class="group pointer">{{ row[element] || 'N/A' }}
                <span
                  class="flex items-center justify-center rounded-full bg-white px-2.5 py-0.5 group-hover:visible invisible absolute right:0">
                  <p class="whitespace-nowrap text-sm">{{ row[element] || 'N/A' }}</p>
                </span>
              </span>
              <span v-else-if="element === 'updated_at'" class="group pointer">{{ formatDate(row[element]) || 'N/A' }}
                <span
                  class="flex items-center justify-center rounded-full bg-white px-2.5 py-0.5 group-hover:visible invisible absolute right:0">
                  <p class="whitespace-nowrap text-sm">{{ formatDate(row[element]) || 'N/A' }}</p>
                </span>
              </span>
              <span class="group pointer" v-else>{{ row[element] }}
                <span
                  class="flex items-center justify-center rounded-full bg-white px-2.5 py-0.5 group-hover:visible invisible absolute right:0">
                  <p class="whitespace-nowrap text-sm">{{ row[element] }}</p>
                </span>
              </span>
            </td>

            <td v-if="actions" class="px-2 py-2 gap-2 flex">
              <div v-for="element in columns" class="flex gap-2">
              <WarningDialog v-if="element === 'status'" heading="Start Robots" :body="`Are you sure you want to
              start`" id="start" :disable="selectingRobot.length > 1" @accept="() => {
                // get deviceeui of selected robtos
                mutateStart([row.id]);
              }
                ">
                <span
                  class="group inline-flex items-center overflow-hidden border-2 rounded-md border-e h-8 px-2 py-2 text-sm/none text-white hover:bg-gray-50 hover:bg-green:900 hover:text-white"
                  :class="!(robots ?? [].length > 0)
                    ? `border-e h-8 px-4 py-2.3 text-sm/none text-gray-600 hover:bg-gray-50 hover:text-gray-700`
                    : 'border-e h-8 px-4 py-2.3 text-sm/none text-gray-600 bg-white hover:text-white hover:bg-green'
                    ">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                    stroke="currentColor" class="w-5 h-5">
                    <path stroke-linecap="round" stroke-linejoin="round"
                      d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
                  </svg>
                </span>
              </WarningDialog>
              <WarningDialog v-if="element === 'status'" heading="Stop Robots" :body="`Are you sure you want to
              stop`" id="stop" :disable="selectingRobot.length > 1" @accept="() => {
                mutateStop([row.id]);
              }
                ">
                <span
                  class="group inline-flex items-center overflow-hidden rounded-md text-gray-700 bg-white border-2 border-e h-8 px-2 py-2 text-sm/none hover:bg-gray-50 hover:bg-red:700 hover:text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                    stroke="currentColor" class="h-5 w-5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
                  </svg>
                </span>
              </WarningDialog>
              <!-- <WarningDialog v-if="element === 'robot'" heading="Stop Restart" :body="`Are you sure you want to
              restart`" :disable="selectingRobot.length === 0" @accept="() => {
                mutateRestart(selectedRobots);
              }
                ">
                <span
                  class="hover:bg-red:700 hover:text-white inline-flex items-center border-2 overflow-hidden rounded-md bg-white border-e h-8 px-2 py-2 text-sm/none text-gray-600 hover:bg-gray-50">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                    stroke="currentColor" class="w-5 h-5">
                    <path stroke-linecap="round" stroke-linejoin="round"
                      d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                  </svg>

                </span>

              </WarningDialog> -->
            </div>
              <span v-if="!(selectedRobots.length > 0)"
                class="flex items-center absolute justify-center rounded-full bg-orange-100 px-2.5 py-0.5 text-amber-700 group-hover:visible invisible absolute top-10 right:0">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                  stroke="currentColor" class="-ms-1 me-1.5 h-4 w-4">
                  <path stroke-linecap="round" stroke-linejoin="round"
                    d="M8.25 9.75h4.875a2.625 2.625 0 010 5.25H12M8.25 9.75L10.5 7.5M8.25 9.75L10.5 12m9-7.243V21.75l-3.75-1.5-3.75 1.5-3.75-1.5-3.75 1.5V4.757c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0c1.1.128 1.907 1.077 1.907 2.185z" />
                </svg>

                <p class="whitespace-nowrap text-sm">Select Robo first</p>
              </span>
              <button v-for="(action, index) in actions" :key="`action${row.id}_${index}`"
                class="btn-sm flex justify-center p-1 border-black font-medium hover:text-primary dark:text-blue-500 hover:underline"
                @click="($event) => {
                  // onAction[key]();
                  buttonClick({ id: row.id, type: action });
                }
                  ">
                <div v-for="element in columns">
                  <p v-if="element === 'status'" class="ml-[-10px] relative group rounded-md border border-2 mt-[-3px] border-gray-200 py-0.4 px-1.2 text-gray-800 hover:bg-orange-400 hover:text-white"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="h-6 w-6 p-[3px]">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                  </svg>
                  <span
                    class="absolute top-[-40px] transform -translate-x-1/2 mb-2 px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  >
                    View
                  </span></p>
                  <p v-if="element === 'address'" class="ml-[-30px] relative group"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                  </svg>
                  <span
                  class="absolute left-[60px] top-0 transform -translate-x-1/2 mb-2 px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                >
                  Edit
                </span>
                  </p>
                  <p v-if="element === 'email'" class="ml-[-20px] relative group"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                  </svg>
                  <span
                      class="absolute left-[60px] top-0 transform -translate-x-1/2 mb-2 px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    >
                      Edit
                    </span>
                  </p>
              </div>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <table v-else class="w-full flex justify-center items-center h-full">
        <div class="h-full flex items-center">
          <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"
            class="w-36 h-36 text-gray-300 dark:text-gray-600">
            <path stroke-linecap="round" stroke-linejoin="round"
              d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H6.911a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661z" />
          </svg>
        </div>
      </table>
    </div>
  </div>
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
