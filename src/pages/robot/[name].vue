<script setup lang="ts">
import { QueryClient, useMutation, useQuery } from "@tanstack/vue-query";
import type { Robot } from "~/models";
import type { Ref } from "vue";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Line } from "vue-chartjs";
import { Pie } from "vue-chartjs";
import { analyticsDataRobots, deleteRobot, fetchProfile, fetchRobot, sendStartCommand, sendStopCommand } from "~/service/api";
import useNotifyStore from "~/stores/notifyStore";
// import {
//   // fetchMonitoringBots,
//   sendStartCommand,
//   sendStopCommand,
//   // sendUpdateCommand,
// } from "~/service/api";
import { useAnalyticsStore } from "~/stores/analyticsStore";
import WarningDialog from "~/components/WarningDialog.vue";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
);

const { setAlert, setSuccess } = useNotifyStore();

const { getAnalyticById } = useAnalyticsStore();
// const { mutate: mutateStart, isLoading: loadingStart } = useMutation(
//   sendStartCommand,
//   {
//     onSuccess: (e) => {
//       // refetchMonitoringBot();
//     },
//   }
// );

// const { mutate: mutateStop, isLoading: loadingStop } = useMutation(
//   sendStopCommand,
//   {
//     onSuccess: (e) => {
//       // refetchMonitoringBot();
//     },
//   }
// );

const router = useRouter();
console.log(router.currentRoute.value.fullPath.split("/")[2]?.split("#")[0]);
const robotId = router.currentRoute.value.fullPath.split("/")[2]?.split("#")[0];
const queryClient = new QueryClient();
const { isLoading, data: robot, } = useQuery(
  ["robot", robotId],
  () => fetchRobot(robotId), {
  staleTime: 60000,
});

const { data: profile } = useQuery({
  queryKey: ["profile"],
  queryFn: fetchProfile,
  refetchOnWindowFocus: false,
  staleTime: Infinity,
});

// Data for Panel Coverage
const panelCoverageData = computed(() => {
  const cleanedPanels = 20;

  const totalPanels = robot.value?.panels_count ?? 0;
  console.log("total panels", totalPanels);
  const remainingPanels = totalPanels - cleanedPanels;

  return {
    labels: ["Cleaned", "Remaining"],
    datasets: [
      {
        data: [cleanedPanels, remainingPanels],
        // backgroundColor: ["#9aff9d", "#ff9e9e"],
        backgroundColor: ["#a4e3f6", "#ddbaa8"],
      },
    ],
  };
});

// Data for Brush Speed over Time
// const brushSpeedData = computed(() => {
//   const labels = analyticsData.value?.map((a: any) =>
//     new Date(a.updatedAt).toLocaleTimeString()
//   );

//   const speeds = analyticsData.value?.map((a: any) => a.brush_speed);

//   return {
//     labels: labels ?? [],
//     datasets: [
//       {
//         label: "Brush Speed",
//         data: speeds ?? [],
//         borderColor: "#FF9800",
//         fill: false,
//       },
//     ],
//   };
// });
// Using fake data for the brush speed chart

const errorDelete: Ref<string> = ref("");

const { mutate: removeRobot } = useMutation(
  () => deleteRobot(robotId),
  {
    onSuccess: (data) => {
      queryClient.invalidateQueries(["robots"]);
      queryClient.setQueriesData(["robots"], (oldData: Robot[]) =>
        oldData.filter(({ id }) => id !== robot.value?.id)
      );
      console.log(data);
      router.back();
      setSuccess("Robot deleted succcessfully");
    },
    onError: (e: any) => {
      errorDelete.value = JSON.stringify(e.response.data.error);
    },
  }
);

const goBack = () => {
  router.back();
};

const loadingDelete = ref(false);
const deleteAction = async () => {
  loadingDelete.value = true;
  await removeRobot();
  await router.back();
  loadingDelete.value = false;
};

// const { data: analyticsData } = useQuery(["analytic", robotId ?? ""], () =>
//   getAnalyticById(robotId)
// );
const selectedTime = ref('10');
const selectedQuantity = ref(10);
// const fromTime = ref();
// const toTime = ref();
// const from = ref();
// const to = ref();
// const maxDateTime = ref()

// const setMaxDateTime = () => {
//   const now = new Date();
//   const year = now.getFullYear();
//   const month = String(now.getMonth() + 1).padStart(2, '0');
//   const day = String(now.getDate()).padStart(2, '0');
//   const hours = String(now.getHours()).padStart(2, '0');
//   const minutes = String(now.getMinutes()).padStart(2, '0');

//   maxDateTime.value = `${year}-${month}-${day}T${hours}:${minutes}`;
// };
// onMounted(() => {
//   setMaxDateTime();
// })
// watch(fromTime, () => {
//   from.value = new Date(fromTime.value).getTime();
//   console.log(from.value);
//   fetchAnalytics();
// });
// watch(toTime, () => {
//   to.value = new Date(toTime.value).getTime();
//   console.log(to.value);
//   fetchAnalytics();
// });

// const { data: analyticsData, isFetching: loadingAnalytics, refetch: fetchAnalytics } = useQuery(
//   ["analytics", robotId, selectedTime.value],
//   () => getAnalyticById(robotId, selectedTime.value),
//   {
//     staleTime: 3000,
//     cacheTime: 3000,
//     select: (data) => data.slice(0, selectedQuantity.value ?? data.length-1),
//   }
// );

const currentPage = ref(1);
const limit = ref(3);

const { data: analyticsData, isFetching: loadingAnalytics, refetch: fetchAnalytics } = useQuery(
  ["analytics", robotId, selectedTime.value],
  () => analyticsDataRobots(robotId, selectedTime.value, currentPage.value, limit.value),
  {
    staleTime: 3000,
    cacheTime: 3000,
    // select: (data) => data.slice(0, selectedQuantity.value ?? data.length-1),
  }
);
// const analyticsData = ref(analyticsResponse.value?.data); // Sorted analytics data
console.log("Analyitis Data : ", analyticsData.value?.data);
const { data: analyticsForWeekly, isFetching: loadingWeeklyAnalytics, refetch: refetchWeeklyAnalytics } = useQuery(
  ["analyticsForWeekly", robotId, '10080', 1, 1],
  () => analyticsDataRobots(robotId, '10080', 1, 1),
  {
    staleTime: 3000,
    cacheTime: 3000,
  }
);
watch([selectedTime, selectedQuantity, currentPage, limit], () => {
  fetchAnalytics();
});

function getLast7Days() {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date();
    day.setDate(day.getDate() - i);
    days.push(day.toLocaleDateString('en-US', { weekday: 'long' }));
  }
  return days;
}

const weeklyRobotRun = computed(() => {
  const robot = robotId;
  const days = getLast7Days();

  const startsPerDay = days.map(day => {
    const startsForDay = analyticsForWeekly.value?.data.filter(analytic => {
      const analyticDate = new Date(analytic?.createdAt).toLocaleDateString('en-US', { weekday: 'long' });
      return analyticDate === day && analytic.robot_id === robot && analytic.type === 'start_forced';
    });
    return startsForDay?.length;
  });
  return {
    labels: days,
    data: startsPerDay
  };
});

const weeklyDataSet = computed(() => {
  // const fakeSpeeds = [30, 45, 60, 55, 70, 65, 50];
  // const fakeLabels = ["6:00 AM", "9:00 AM", "12:00 PM", "3:00 PM", "6:00 PM", "9:00 PM", "12:00 AM"];

  return {
    labels: weeklyRobotRun.value?.labels,
    datasets: [
      {
        label: "Run",
        data: weeklyRobotRun.value?.data.map(value => value ?? 0),
        borderColor: "#2563eb",
        fill: false,
        tension: 0.3,
      },
    ],
  };
});



const status = computed(() => {
  console.log(analyticsData.value?.data);

  if (!analyticsData.value?.data) {
    return "--";
  }
  const now = new Date();
  const lastUpdate = new Date(analyticsData.value?.data[0]?.updatedAt ?? '');
  console.log(lastUpdate);
  if (analyticsData.value?.data[0]?.type === "interrupt") {
    return "Offline";
  }

  const time = Math.floor((now.getTime() - lastUpdate.getTime()) / 60000);
  console.log(time);

  if (time <= 5) {
    return "Live";
  } else if (time > 5 && time <= 10) {
    return "Live";
  } else {
    return "Offline";
  }
});


const statustyle = computed(() => {
  if (!analyticsData.value?.data) {
    return "text-gray-500";
  }
  const now = new Date();
  const lastUpdate = new Date(analyticsData.value?.data[0]?.updatedAt ?? '');
  const time = Math.floor((now.getTime() - lastUpdate.getTime()) / 60000);
  if (analyticsData.value?.data[0]?.type === "interrupt") {
    return "text-red-500";
  }

  if (time <= 5) {
    return "text-green-500";
  } else if (time > 5 && time <= 10) {
    return "text-orange-500";
  } else {
    return "text-red-500";
  }
});

// Pagination handlers
const nextPage = () => {
  currentPage.value += 1;
};

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value -= 1;
  }
};

const goToPage = (page: number) => {
  currentPage.value = page;
}

const { isLoading: loadingStart } = useMutation(
  sendStartCommand,
  {
    onSuccess: (e) => {

      // refetch();
      // refetchMonitoringBot();
    },
  }
);
watch(loadingStart, async (newVal) => {
  if (newVal) {
    setAlert("Sending Start Command");
    console.log("robots: ", robotId);
  }
  else setTimeout(() => setAlert(null), 1000);
});

const { isLoading: loadingStop } = useMutation(
  sendStopCommand,
  {
    onSuccess: (e) => {
      // refetch();
      // refetchMonitoringBot();
    },
  }
);

watch(loadingStop, async (newVal) => {
  if (newVal) setAlert("Sending Stop Command");
  else setTimeout(() => setAlert(null), 1000);
});


const showModal = ref(false);

const showActivityModal = () => {
  showModal.value = !showModal.value;
};


console.log(robot);
</script>

<script lang="ts">
export default {
  name: "DevicePage",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <div class="w-full h-full pb-6">
    <ToolBar :heading="robot?.name ?? 'Robot Name'">
      <div class="flex gap-2 overflow-x-auto">
        <WarningDialog heading="Delete Robot" body="Are you sure you want to
                delete the robot?" id="removeRobot" @accept="deleteAction" :disable="false">
          <button v-if="profile.access_level === 1" :disabled="loadingDelete" type="button"
            class="py-2 px-4 inline-flex justify-center items-center gap-x-2 text-sm font-medium rounded-lg border border-red-600 bg-white text-red-600 shadow-sm hover:bg-red-600 hover:text-white duration-200 focus:outline-none focus:bg-red-500 disabled:opacity-50 disabled:pointer-events-none dark:bg-neutral-800 dark:border-neutral-700 dark:text-red-600 dark:hover:bg-red-700 dark:focus:bg-red-700">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
              stroke="currentColor" class="w-5 h-5">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
            <p class="hidden sm:inline">Delete Robot</p>
          </button>
        </WarningDialog>
        <button @click="goBack" type="button"
          class="py-1 pr-2 md:pr-6 pl-2 inline-flex justify-start-l items-center gap-x-2 text-sm font-medium rounded-lg border border-primary bg-white text-primary shadow-sm hover:bg-primary hover:text-white duration-200 focus:outline-none focus:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none dark:bg-neutral-800 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-700 dark:focus:bg-neutral-700">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
            stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
          <p class="hidden sm:inline">Back</p>
        </button>
      </div>
    </ToolBar>
    <div class="h-full overflow-y-auto p-4">
      <div class="flex flex-col h-full gap-4">
        <!-- Loading State -->
        <div v-if="isLoading" class="flex items-center justify-center h-[30rem]">
          <Loading />
        </div>

        <!-- Robot Details Section -->
        <section v-if="robot" class="dark:bg-gray-900 rounded-lg space-y-4 pb-12">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Card 1: Basic Information -->
            <div class="bg-gray-50 dark:bg-gray-800 h-40vh p-2 px-4 rounded-lg shadow-md overflow-y-auto">
              <h2 class="text-lg font-semibold text-gray-800 dark:text-gray-200">Basic Information</h2>
              <div class="flex md:flex-row flex-col justify-between">
                <dl class="space-y-4 mt-2">
                  <div>
                    <dt class="text-gray-500">Robot Name:</dt>
                    <dd class="text-gray-800 dark:text-gray-200">{{ robot.name }}</dd>
                  </div>
                  <div>
                    <dt class="text-gray-500">Panel Count:</dt>
                    <dd class="text-gray-800 dark:text-gray-200">{{ robot.panels_count }}</dd>
                  </div>
                  <div>
                    <dt class="text-gray-500">Address:</dt>
                    <dd class="text-gray-800 dark:text-gray-200">{{ (robot as any)?.address ?? 0 }}</dd>
                  </div>
                  <div>
                    <dt class="text-gray-500">Battery:</dt>
                    <dd class="text-gray-800 dark:text-gray-200">{{ (robot as any)?.battery ?? 0 }}%</dd>
                  </div>
                </dl>
                <dl class="space-y-4 mt-2">
                  <div>
                    <dt class="text-gray-500">Robot Id:</dt>
                    <dd class="text-gray-800 dark:text-gray-200">{{ robot.id }}</dd>
                  </div>
                  <div>
                    <dt class="text-gray-500">Drive and Brush Speed:</dt>
                    <dd class="text-gray-800 dark:text-gray-200">{{ robot.drive_speed }}%, {{ robot.brush_speed }}%</dd>
                  </div>
                  <div>
                    <dt class="text-gray-500">Latest Update:</dt>
                    <dd class="text-gray-800 dark:text-gray-200">{{ (analyticsData && new
                      Date(analyticsData[0]?.updatedAt).toLocaleString()) ??
                      "N/A" }}</dd>
                  </div>
                  <div>
                    <dt class="text-gray-500">Robot State:</dt>
                    <!-- <span :class="statusClass">{{ statusText }}</span> -->
                    <!-- <dd class="text-gray-800 dark:text-gray-200" :class="statusClass">{{ (analyticsData && analyticsData[0]?.state) ?? "N/A" -->
                    <dd class="text-gray-800 dark:text-gray-200" :class="statustyle">{{ status }}</dd>
                  </div>
                </dl>
              </div>
            </div>
            <div class="bg-gray-50 p-4 pb-8 md:h-full h-36vh max-h-[40vh] rounded-lg shadow-md ">
              <div class="flex justify-between items-center">
                <div class="flex items-center md:gap-6 gap-4 overflow-x-auto">
                  <h2 class="text-xl font-semibold mb-4 hidden sm:inline">Activity Log ({{ analyticsData?.data.length
                    }})</h2>
                  <h2 class="text-md font-semibold mb-4 sm:hidden">Activity</h2>
                  <div class="relative mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                      stroke="gray-500" class="w-5 h-5 absolute top-1.5 left-1.4">
                      <path stroke-linecap="round" stroke-linejoin="round"
                        d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                    </svg>
                    <select id="timeFilter" name="timeFilter" v-model="selectedTime"
                      class="inline-flex items-center text-gray-500 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 focus:ring-4 focus:ring-gray-200 rounded-lg text-sm pl-6 pr-4 py-1.5 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:border-gray-600 dark:focus:ring-gray-700">
                      <option value="10">10 minutes</option>
                      <option value="30">30 minutes</option>
                      <option value="60">1 hour</option>
                      <option value="600">10 hours</option>
                      <option value="1440">24 hours</option>
                      <option value="2880">48 hours</option>
                    </select>
                  </div>


                  <!-- <div class="relative mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                      stroke="gray-500" class="w-5 h-5 absolute top-1.5 left-1.4">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M4 4h16v16H4V4zM8 8v8M12 6v10M16 10v6" />
                    </svg>

                    <select id="timeFilter" name="timeFilter" v-model.number="selectedQuantity"
                      class="inline-flex items-center text-gray-500 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 focus:ring-4 focus:ring-gray-200 rounded-lg text-sm pl-6 pr-4 py-1.5 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:border-gray-600 dark:focus:ring-gray-700">
                      <option value="10">10 logs</option>
                      <option value="20">20 logs</option>
                      <option value="50">50 logs</option>
                      <option value="100">100 logs</option>
                    </select>
                  </div> -->
                  <nav class="flex justify-center gap-x-2" aria-label="Pagination">
                      <button @click="prevPage" :disabled="currentPage <= 1" type="button"
                        class="min-h-[38px] min-w-[38px] py-1 px-2 inline-flex justify-center items-center gap-x-2 text-sm rounded-lg border border-transparent text-gray-800 hover:bg-gray-200 focus:outline-none focus:bg-gray-100 disabled:opacity-50 disabled:pointer-events-none dark:border-transparent dark:text-white dark:hover:bg-white/10 dark:focus:bg-white/10"
                        aria-label="Previous">
                        <svg class="shrink-0 size-2" xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                          stroke-linejoin="round">
                          <path d="m15 18-6-6 6-6"></path>
                        </svg>
                        <span class="sr-only">Previous</span>
                      </button>
                      <div class="flex items-center gap-x-1">
                        <button v-for="page in analyticsData?.meta?.totalPages" :key="page" @click="goToPage(page)"
                          :class="['min-h-[38px] min-w-[38px] flex justify-center items-center py-1 px-2 text-sm rounded-lg focus:outline-none',
                            currentPage === page ? 'bg-blue-500 text-white border-blue-500' : 'bg-gray-200 border-gray-200 text-gray-800 hover:bg-gray-300']">
                          {{ page }}
                        </button>
                      </div>
                      <button @click="nextPage" :disabled="currentPage >= analyticsData?.meta?.totalPages" type="button"
                        class="min-h-[38px] min-w-[38px] py-1 px-2 inline-flex justify-center items-center gap-x-2 text-sm rounded-lg border border-transparent text-gray-800 hover:bg-gray-200 focus:outline-none focus:bg-gray-100 disabled:opacity-50 disabled:pointer-events-none dark:border-transparent dark:text-white dark:hover:bg-white/10 dark:focus:bg-white/10"
                        aria-label="Next">
                        <span class="sr-only">Next</span>
                        <svg class="shrink-0 size-2" xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                          stroke-linejoin="round">
                          <path d="m9 18 6-6-6-6"></path>
                        </svg>
                      </button>
                    </nav>
                </div>
                <div>
                  <!-- <svg v-if="loadingAnalytics" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                  stroke-width="1.5" stroke="currentColor" class="w-4 animate-spin">
                  <path stroke-linecap="round" stroke-linejoin="round"
                    d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg> -->
                  <!-- <button v-else @click="() => {
                  // fetchAnalytics();
                  showActivityModal();
                }" class="text-sm font-semibold p-1 duration-300 hover:bg-gray-200 mb-4 rounded-lg"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
  <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
</svg>
                </button> -->
                  <ActivityModal :disable="false" :data="analyticsData?.data ?? []" />
                </div>
              </div>
              <div class="overflow-y-auto h-80%">
                <ul>
                  <li v-for="log in analyticsData?.data" :key="log.robot_id" class="mb-2">
                    <div class="flex items-center">
                      <div class="bg-gray-200 p-2 rounded-full mr-4 mb-2">
                        <svg v-if="log.type === 'start_forced'" class="w-6 h-6 text-white rounded-full"
                          viewBox="0 0 24 24" fill="gray-200" xmlns="http://www.w3.org/2000/svg">
                          <path
                            d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z M14.5 9.5L9 15M10 9H14.6717C14.853 9 15 9.14703 15 9.32837V14"
                            stroke="green-500" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                        <svg v-if="log?.type === 'running-back'" class="w-6 h-6 rounded-full bg-gray-200"
                          viewBox="0 0 24 24" fill="gray-200" xmlns="http://www.w3.org/2000/svg">
                          <path opacity="0.1"
                            d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                            fill="blue-500" />
                          <path
                            d="M12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21Z"
                            stroke="blue-500" stroke-width="2" />
                          <path d="M9.5 14.5L15 9" stroke="blue-500" stroke-width="2" stroke-linecap="round"
                            stroke-linejoin="round" />
                          <path d="M14 15H9.32833C9.147 15 9 14.853 9 14.6716V10" stroke="blue-500" stroke-width="2"
                            stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                        <svg v-if="log?.type === 'interrupt'" class="w-6 h-6 rounded-full bg-gray-200"
                          viewBox="0 0 24 24" fill="gray-200" xmlns="http://www.w3.org/2000/svg">
                          <path
                            d="M5.63605 5.63603L18.364 18.364M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                            stroke="red-500" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                      </div>
                      <div class="w-full flex justify-between">
                        <div class="mb-2">
                          <div class="font-bold">{{ log.type }}</div>
                          <div class="text-gray-600 text-sm">{{ new Date(log.createdAt).toLocaleTimeString() }} • {{ 28
                            }}&deg;C</div>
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
                            </svg> <span class="text-3">10V</span>
                          </div>
                          <div class="flex gap-1.3 items-center">
                            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="blue-600" data-name="025_SCIENCE"
                              id="_025_SCIENCE" xmlns="http://www.w3.org/2000/svg">
                              <path class="cls-1"
                                d="M11,17H3a1,1,0,0,1-1-1V4A1,1,0,0,1,3,3h8a1,1,0,0,1,0,2H4V15h7a1,1,0,0,1,0,2Z" />
                              <path class="cls-1" d="M11,9H3A1,1,0,0,1,3,7h8a1,1,0,0,1,0,2Z" />
                              <path class="cls-1" d="M11,13H3a1,1,0,0,1,0-2h8a1,1,0,0,1,0,2Z" />
                              <path class="cls-1" d="M7,17a1,1,0,0,1-1-1V4A1,1,0,0,1,8,4V16A1,1,0,0,1,7,17Z" />
                              <path class="cls-1" d="M11,22H8a1,1,0,0,1,0-2h2V4a1,1,0,0,1,2,0V21A1,1,0,0,1,11,22Z" />
                              <path class="cls-1"
                                d="M16.5,18a1,1,0,0,1-.82-1.57L18.08,13H15.5a1,1,0,0,1-.89-.54,1,1,0,0,1,.07-1l3.5-5a1,1,0,0,1,1.64,1.14L17.42,11H20a1,1,0,0,1,.89.54,1,1,0,0,1-.07,1l-3.5,5A1,1,0,0,1,16.5,18Z" />
                            </svg>
                            <span class="text-3">20V</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div class="flex xl:flex-row lg:flex-row md:flex-row flex-col justify-between items-center gap-4">
            <!-- Weekly run of robot -->
            <div class="xl:w-[60%] lg:w-[60%] md:w-[60%] w-full h-68 pt-4 px-4 pb-8 shadow-md bg-gray-50 rounded-lg">
              <h2 class="text-center">Weekly run of <span class="font-semibold">{{ robot?.name ?? 'Robot' }}</span></h2>
              <Line :data="weeklyDataSet"
                :options="{ responsive: true, maintainAspectRatio: false, scales: { y: { grid: { drawOnChartArea: false } } } }" />
            </div>
            <!-- Panel Coverage Pie Chart -->
            <div class="xl:w-[40%] lg:w-[40%] md:w-[40%] w-full h-68 p-6 pb-12 shadow-md bg-gray-50 rounded-lg">
              <h2 class="text-center">Panels Coverage</h2>
              <Pie :data="panelCoverageData" :options="{ responsive: true, maintainAspectRatio: false, }" />
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
