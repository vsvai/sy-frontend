<script setup lang="ts">
import { storeToRefs } from "pinia";
import { useAnalyticsStore } from "~/stores/analyticsStore";
import { useRobotStore } from "~/stores/robotStore";
import { useQuery } from "@tanstack/vue-query";

// const openFilter = ref(false);
const analyticsStore = useAnalyticsStore();
const { realTimeAnalytics, realTimeSending } = storeToRefs(analyticsStore);
const { getNewAnalytics, removedAnalytics } = analyticsStore;

const robotStore = useRobotStore();
const { selectedOrganization } = storeToRefs(useAuthStore());
// const { robots } = storeToRefs(robotStore);
const { getRobots } = robotStore;
const {
  data: robots,
  isLoading,
  refetch: refetchRobot,
} = useQuery({
  queryKey: ["robots", selectedOrganization.value],
  queryFn: () => getRobots(selectedOrganization.value ?? ''),
  staleTime: 60000,
  refetchOnWindowFocus: false,
  enabled: !!selectedOrganization.value,
  onSuccess: (e) => {
    console.log(e);
  },
});

watch(selectedOrganization, () => {
  refetchRobot();
})
onMounted(() => {
  if (!robots.value?.length) getRobots(selectedOrganization.value ?? '');
});

const { data: analyticsData } = useQuery(["analytics_DATA"], getNewAnalytics, {
  staleTime: 1000 * 60,
  refetchInterval: 1000 * 60,
  onError: (err: any) => {
    console.log(err);
  },
});

const analyticsValues = computed(() => {
  const analytics = analyticsData.value ? analyticsData.value : [];
  if (realTimeAnalytics.value) {
    return [...analytics, ...realTimeAnalytics.value];
  }
  return analyticsData.value ? analyticsData.value : [];
});

const latestAnalytics = computed<any>(() => {
  try {
    if (!analyticsValues.value) return [];

    return analyticsValues.value?.map((analytic, key) => {
      return {
        ...analytic,
        id: analytic?.docId,
        robot: robots.value?.find((robot) => robot.id === analytic.robot_id)
          ?.name,
        name:
          robots.value?.find(({ id }) => id === analytic.robot_id)?.name ??
          analytic.analytics_type ??
          "uplink",
        battery: analytic.message_decoded?.battery_percentage + "%",
        updated_at: analytic.updatedAt,
        recieved: `
                 ${new Date(analytic.updatedAt)
            .toLocaleTimeString()
            ?.split(".")[0]
            .split(":")
            .slice(0, 2)
            .join(":")}
                  ${new Date(analytic.updatedAt)
            .toLocaleTimeString()
            ?.split(" ")[1]
          }`,
        state: analytic?.message_decoded?.state,
        signal: analytic?.message_decoded?.signal_strength,
        data:
          analytic.analytics_type ??
          Object.keys(analytic.message_decoded).map((key) => {
            return `${key} : ${analytic.message_decoded[key]}`;
          }),
      };
    });
  } catch (err) {
    console.log(err);
    return [];
  }
});










// const updateAnalytics = computed<any>(() => {
//   if (!analyticsValues.value) return [];
//   return analyticsValues.value
//     ?.filter((analytics) => {
//       return robots.value?.map(({ id }) => id).includes(analytics?.robot_id);
//     })
//     ?.map((analytic, key) => {
//       return {
//         ...analytic,
//         id: analytic?.docId,
//         robot: robots.value?.find((robot) => robot.id === analytic.robot_id)
//           ?.name,
//         name:
//           robots.value?.find(({ id }) => id === analytic.robot_id)?.name ??
//           analytic.analytics_type ??
//           "uplink",
//         battery: analytic.message_decoded?.battery_percentage + "%",
//         updated_at: analytic.updatedAt,
//         recieved: `
//                  ${new Date(analytic.updatedAt)
//                    .toLocaleTimeString()
//                    ?.split(".")[0]
//                    .split(":")
//                    .slice(0, 2)
//                    .join(":")}
//                   ${
//                     new Date(analytic.updatedAt)
//                       .toLocaleTimeString()
//                       ?.split(" ")[1]
//                   }`,
//         state: analytic?.message_decoded?.state,
//         signal: analytic?.message_decoded?.signal_strength,
//         data:
//           analytic.analytics_type ??
//           Object.keys(analytic.message_decoded).map((key) => {
//             return `${key} : ${analytic.message_decoded[key]}`;
//           }),
//       };
//     });
// });
</script>

<script lang="ts">
export default {
  name: "Analytics",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <div class="mt-[-0.5rem] flex gap-2">
    <div class="w-[100%]">
      <TheTable :actions="['view']" :disable-tick="true" :data="latestAnalytics"
        :columns="['robot', 'state', 'battery', 'signal', 'recieved']" :loading="false" :on-action="[() => { }]"
        @clicked="(data) => {
            removedAnalytics(data.id);
          }
          ">
        <!-- <template #filter>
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
                <li>
                  <a
                    class="block flex justify-between px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                    :class="{
                      'bg-gray-200 text-black':
                        filterField === filterby || false,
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
            </div></div
        ></template> -->
      </TheTable>
    </div>
    <div class="w-[30vw] !h-[73vh] gap-2 flex flex-col overflow-scroll">
      <h4 class="text-xm font-semibold text-gray-700 dark:text-gray-200 px-2">
        Robot Updates
        <!-- [isStarted, Config Updated, ] -->
      </h4>
      <TheTable outerHeight="h-[70vh]" :disable-tick="true" :disable-filter="true" :data="realTimeSending.reverse().map((data) => {
        return {
          ...data,
          name: data.robotId,
          robot:
            robots.find(({ id }) => id === data.robotId)?.name ?? 'N/A',
          type: data.type ?? 'sending',
          updated_at: Math.random(),
        };
      })
        " :columns="['robot', 'type']" :loading="false" @clicked="(data) => {
            removedAnalytics(data.id);
          }
          " :on-action="[() => { }]">
        <!-- <template #filter>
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
                <li>
                  <a
                    class="block flex justify-between px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                    :class="{
                      'bg-gray-200 text-black':
                        filterField === filterby || false,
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
            </div></div
        ></template> -->
      </TheTable>
      <h4 class="text-xm font-semibold text-gray-700 dark:text-gray-200 px-2">
        Robot Warnings {{ realTimeSending.length }}
        <!-- [Technical Issue, Battery Low] -->
      </h4>
      <TheTable outerHeight="h-full" :disable-tick="true" :disable-filter="true" :actions="[]" :on-action="[() => { }]"
        :data="realTimeSending.map((data) => {
          return {
            ...data,
            name: data.robotId,
            robot:
              robots.find(({ id }) => id === data.robotId)?.name ?? 'N/A',
            type: data.type,
            updated_at: data.updatedAt,
          };
        })
          " :columns="['robot', 'type', 'analytics_type']" :loading="false" @clicked="(data) => {
            removedAnalytics(data.id);
          }
          ">
        <!-- <template #filter>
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
                <li>
                  <a
                    class="block flex justify-between px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                    :class="{
                      'bg-gray-200 text-black':
                        filterField === filterby || false,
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
            </div></div
        ></template> -->
      </TheTable>
    </div>
  </div>
</template>
