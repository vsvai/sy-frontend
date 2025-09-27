<script setup lang="ts">
import { ref } from 'vue';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "vue-chartjs";
import { storeToRefs } from 'pinia';
import { fetchDailyData, fetchOrganization } from '~/service/api';
import { useQuery } from '@tanstack/vue-query';
import ActivityModal from '../ActivityModal.vue';
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const { selectedOrganization } = storeToRefs(useAuthStore());
const { getRealTimeAnalytics } = useAnalyticsStore();

const selectedTime = ref('1440');
const selectedQuantity = ref(10);

const { data: dailyAnalytics, isLoading: loadDailyData, refetch: refetchDailyAnalytics} = useQuery({
  queryKey: ["dailyData", selectedOrganization.value, selectedTime.value],
  queryFn: () => getRealTimeAnalytics(selectedOrganization.value ?? '', selectedTime.value),
  enabled: !!selectedOrganization.value,
  staleTime: 30000,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  select: (data) => data.slice(0, selectedQuantity.value ?? data.length-1),
});
const { data: dailyRunAnalytics, isLoading: loadDailyRunData, refetch: refetchDailyRunAnalytics} = useQuery({
  queryKey: ["dailyRunData", selectedOrganization.value, '1440'],
  queryFn: () => getRealTimeAnalytics(selectedOrganization.value ?? '', '1440'),
  enabled: !!selectedOrganization.value,
  staleTime: 30000,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  // select: (data) => data.slice(0, selectedQuantity.value ?? data.length-1),
});

watch(selectedTime || selectedQuantity, () => {
  refetchDailyAnalytics();
});

console.log(dailyAnalytics.value);

const { data: dailyData, isLoading: loadDaily, refetch: refetchDailyData} = useQuery({
  queryKey: ["dailyData", selectedOrganization.value],
  queryFn: () => fetchDailyData(selectedOrganization.value ?? '',),
  enabled: !!selectedOrganization.value,
  staleTime: 30000,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
});

const { data: org, isLoading, refetch: refetchOrg } = useQuery({
  queryKey: ["org", selectedOrganization.value],
  queryFn: () => fetchOrganization(selectedOrganization.value ?? ''),
  refetchOnWindowFocus: true,
  staleTime: Infinity,
});

const activeRobots = computed(() => dailyData.value?.robotCount || 0);
const totalPanelsCleaned = computed(() => {
  return dailyData.value?.totalPanelsCleaned || 0;
});
// const totalPanelsCount = computed(() => dailyData.value?.panelCount || 0);

watch(selectedOrganization, () => {
  refetchDailyData();
  refetchDailyAnalytics();
  refetchDailyRunAnalytics();
  refetchOrg();
});
watch(org, () => {
  refetchgetWeather();
});

const dailyRobotRun = computed(() => {
  const labels: string[] = [];
  const data: number[] = [];
  let totalRunCount = 0;
  const startTimeMap = new Map();

  dailyRunAnalytics.value?.forEach(analytic => {
    if (analytic.type === "start_forced") {
      const startTime = new Date(analytic.updatedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

      if (startTimeMap.has(startTime)) {
        startTimeMap.set(startTime, startTimeMap.get(startTime) + 1);
      } else {
        startTimeMap.set(startTime, 1);
      }

      totalRunCount++;
    }
  });
  startTimeMap.forEach((count, time) => {
    labels.unshift(time); 
    data.unshift(count);  
  });

  return {
    labels,
    data,
    totalRunCount
  };
});

const robotsError = computed(() => {
  const error = dailyRunAnalytics.value?.filter(analytic => analytic.type === 'running_error').map(analytic => analytic.robot_id);
  return new Set(error).size;
});

const { data: weather, refetch: refetchgetWeather } = useQuery({
  queryKey: ["weather", org.value?.x, org.value?.y],
  queryFn: () => getWeather(org.value?.x, org.value?.y),
  enabled: false,
  staleTime: Infinity,
})

const getWeather = async (x: string, y: string) => {
  const data = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${x}&lon=${y}&appid=892a8a97aaa1de2c65c849ca5bce662d&units=metric`);
  const json = await data.json();
  // console.log(json);
  return json;
};


function formatDate() {
  const date = new Date();

  // Array of month names
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();

  return `${day} ${month} ${year}`;
}
// console.log(formatDate());

const weatherIconMap = {
  '01d': 'sunny',        // Clear Sky Day
  '01n': 'clear-night',  // Clear Sky Night
  '02d': 'partly-cloudy-day', // Few Clouds Day
  '02n': 'partly-cloudy-night', // Few Clouds Night
  '03d': 'cloudy',       // Scattered Clouds
  '03n': 'cloudy',       // Scattered Clouds Night
  '04d': 'broken-clouds', // Broken Clouds
  '04n': 'broken-clouds', // Broken Clouds Night
  '09d': 'shower-rain',  // Shower Rain Day
  '09n': 'shower-rain',  // Shower Rain Night
  '10d': 'rain',         // Rain Day
  '10n': 'rain',         // Rain Night
  '11d': 'thunderstorm', // Thunderstorm Day
  '11n': 'thunderstorm', // Thunderstorm Night
  '13d': 'snow',         // Snow Day
  '13n': 'snow',         // Snow Night
  '50d': 'mist',         // Mist Day
  '50n': 'mist'          // Mist Night
};

// Updated summary cards with gradient backgrounds
const summaryCards = computed(() => {
  return [{
    label: 'Total Panels Cleaned',
    value: totalPanelsCleaned.value,
    bgColor: 'bg-gradient-to-r from-blue-100 to-blue-200',
    icon: 'M5 13l4 4L19 7',
    iconColor: 'text-blue-500',
  },
  {
    label: 'Active Robots',
    value: activeRobots.value,
    bgColor: 'bg-gradient-to-r from-green-100 to-green-200',
    icon: 'M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    iconColor: 'text-green-500',
  }];
});

const cautionCards = ref([
  {
    label: 'Errors',
    value: robotsError.value ?? '-',
    bgColor: 'bg-gradient-to-r from-red-100 to-red-200',
    icon: 'M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z',
    iconColor: 'text-red-500',
  },
  {
    label: 'Warnings',
    value: 2,
    bgColor: 'bg-gradient-to-r from-yellow-100 to-yellow-200',
    icon: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z',
    iconColor: 'text-yellow-500',
  },
]);


let showModal = ref(false);
const showActivityModal = () => {
  showModal.value = !showModal.value;
}

</script>
<template>
  <div class="lg:px-6 md:px-6 px-1 xl:pt-5 lg:pt-5 md:pt-5 pt-3 pb-6">
    <div class="flex xl:flex-row lg:flex-row md:flex-row flex-col gap-6"><!--flex -->
      <div class="xl:w-60vw lg:w-60vw md:w-60vw w-76vw">
        <div class="flex xl:gap-6 lg:gap-6 md:gap-6 gap-4 mb-6"> <!--flex -->
          <div v-for="card in summaryCards" :key="card.label"
            :class="card.bgColor + ' flex xl:flex-row lg:flex-row md:flex-row flex-col items-center xl:p-4 lg:p-4 md:p-4 p-2 rounded-lg shadow-md text-white xl:w-25vw lg:w-25vw md:w-25vw w-1/2'">
            <svg v-if="card.icon" :class="card.iconColor + ' w-10 h-10 mr-4'" fill="none" stroke="currentColor"
              viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="card.icon"></path>
            </svg>
            <div class="text-gray-800 xl:block lg:block md:block flex gap-6 items-center">
              <div class="text-lg font-semibold">{{ card.label }}</div>
              <div class="text-2xl font-bold">{{ card.value }}</div>
            </div>
          </div>
        </div>
        <div
          class="bg-gray-50 lg:h-60 md:h-60 xl:h-60 h-60 lg:w-full md:w-full xl:w-full w-full rounded-xl pb-4 shadow-md mb-6">
          <div class="flex justify-between px-5 p-3 rounded-t-xl">
            <div class="text-lg">
              Daily Run
            </div>
            <div class="text-lg">
              {{dailyRobotRun?.totalRunCount ?? '--'}}
            </div>
          </div>
          <div class="h-[80%] w-[90%] mx-auto">
            <Line :data="{
              labels: dailyRobotRun?.labels,
              datasets: [
                {
                  label: 'Robot Runs',
                  data: dailyRobotRun?.data,
                  fill: true,
                  borderColor: 'blue',
                  tension: 0.3,
                  borderWidth: 2,
                },
              ],
            }" :options="{
              responsive: true,
              maintainAspectRatio: false,
              aspectRatio: 1 / 1,
              plugins: { legend: { display: false } },
              scales: {
                x: {
                  beginAtZero: true,
                  grid: {
                    // drawOnChartArea: false
                  }
                },
                y: {
                  grid: {
                    drawOnChartArea: false
                  }
                }
              }
            }" />
          </div>
        </div>
        <div class="bg-gray-50 p-4 pb-8 rounded-lg shadow-md h-40 lg:w-full xl:w-full md:w-full w-full">
          <div class="flex justify-between">
            <div class="flex xl:gap-6 lg:gap-6 md:gap-6 gap-3 overflow-x-auto scrollbar-hidden">
              <h2 class="xl:text-xl lg:text-xl md:text-xl text-sm font-semibold mb-4">
                <span class="sm:hidden">Activity ({{ dailyAnalytics?.length }})</span>
                <span class="hidden sm:inline">Activity Log ({{ dailyAnalytics?.length }})</span>
              </h2>
              <div class="relative">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="gray-500" class="w-5 h-5 absolute top-1.5 left-1.4">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
                <select
                  id="timeFilter"
                  name="timeFilter"
                  v-model="selectedTime"
                  class="inline-flex items-center text-gray-500 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 focus:ring-4 focus:ring-gray-200 rounded-lg text-sm pl-6 xl:pr-4 lg:pr-4 md:pr-4 pr-0 py-1.5 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:border-gray-600 dark:focus:ring-gray-700"
                >
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="300">5 hour</option>
                  <option value="600">10 hours</option>
                  <option value="1440">24 hours</option>
                </select>
              </div>
              <div class="relative">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="gray-500" class="w-5 h-5 absolute top-1.5 left-1.4">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 4h16v16H4V4zM8 8v8M12 6v10M16 10v6" />
                </svg>
                <select
                  id="timeFilter"
                  name="timeFilter"
                  v-model.number="selectedQuantity"
                  class="inline-flex items-center text-gray-500 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 focus:ring-4 focus:ring-gray-200 rounded-lg text-sm pl-6 pr-4 py-1.5 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:border-gray-600 dark:focus:ring-gray-700"
                >
                  <option value="10">10 logs</option>
                  <option value="20">20 logs</option>
                  <option value="50">50 logs</option>
                  <option value="100">100 logs</option>
                </select>
              </div>
            </div>
            <div>
              <ActivityModal :disable="false" :data="dailyAnalytics" />
            </div>
          </div>
          <div class="overflow-y-auto h-80%">
            <ul>
              <li v-for="log in dailyAnalytics" :key="log.id" class="mb-2">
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
                      <div class="font-bold capitalize">{{ log.type }}</div>
                      <div class="text-gray-600 text-sm">{{ new Date(log.createdAt).toLocaleDateString() }} • {{
                        log.message_decoded?.temperature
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
                        </svg> <span class="text-3">{{ log.message_decoded?.battery_voltage }}V</span>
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
                        <span class="text-3">{{ log.message_decoded?.panel_voltage }}V</span>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div class="xl:w-40vw lg:w-40vw md:w-40vw w-76vw">
        <div
          class="relative h-89 p-5 text-gray-800 flex flex-col justify-between bg-gradient-to-r from-violet-100 to-violet-300 rounded-xl shadow-md mb-6 cursor-default">
          <div class="text-lg">
            {{ formatDate() }}
          </div>
          <div class="text-lg relative">
            <span class="text-4xl font-bold"><span class="text-sm text-gray-600 font-light absolute top-[-20px]">{{
              org?.address }}</span><span>{{ weather?.main?.temp.toFixed(0) ?? '0' }}°C</span></span>
            <div class="text-sm text-gray-600 mt-2 ">{{ weather?.weather[0]?.description }}</div>
          </div>
          <div class="text-lg flex items-center justify-between">
            <div>Wind: {{ weather?.wind?.speed ?? '0' }} km/h</div>
            <div>Humidity: {{ weather?.main?.humidity ?? '0' }}%</div>
          </div>
          <div class="absolute xl:top-10 lg:top-10 md:top-10 top-18 right-10 w-32 h-32 opacity-80">
            <template v-if="weatherIconMap[weather?.weather[0]?.icon] === 'sunny'">
              <svg fill="gray-600" class="h-37 w-37" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg"
                xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 256 256" xml:space="preserve">
                <g>
                  <g>
                    <g>
                      <g>
                        <g>
                          <g>
                            <g>
                              <path
                                d="M249,78c-1-2.8-3.9-4.2-6.7-3.2l-15.6,5.6c-3.3-6.8-8.4-12.2-15.1-16.5l7-14.9c1.4-2.9,0.3-5.7-2.5-7.1
                                c-2.9-1.4-5.7-0.3-7.1,2.5l-7,14.9c-7.7-2.4-15.3-2.5-22.4-1.2L174,42.6c-1-2.8-3.9-4.2-6.7-3.2c-2.8,1-4.2,3.9-3.2,6.7
                                l5.6,15.6c-6.8,3.3-12.2,8.4-16.5,15.1l-14.9-7c-2.9-1.4-5.7-0.3-7.1,2.5c-1.4,2.9-0.3,5.7,2.5,7.1l14.9,7
                                c-1.3,4.1-1.9,8.2-2,12.2c-5.6-2.2-11.6-3.4-18-3.4c-24.7,0-45.1,18.3-48.4,42.1c-3.3-1.1-6.7-1.8-10.3-1.8
                                c-18.6,0-33.7,15.1-33.7,33.7c0,0.2,0,0.3,0,0.5c-1.5-0.3-3-0.5-4.6-0.5c-13.2,0-23.8,10.7-23.8,23.8
                                c0,13.2,10.7,23.8,23.8,23.8c0,0,145.6-0.8,146.6-0.8c18.6,0,33.7-15.1,33.7-33.7c0-18.6-15.1-33.7-33.7-33.7
                                c-0.3,0-0.7,0.1-1,0.1c0.1-1.5,0.2-3.1,0.2-4.7c0-1.3-0.1-2.6-0.2-3.9c7.1,2,14.2,2,20.8,0.7l5.6,15.6c1,2.8,3.9,4.2,6.7,3.2
                                c1.4-0.5,2.6-1.7,3-2.7c0.5-1,0.7-2.6,0.1-4l-5.6-15.6c6.8-3.3,12.2-8.4,16.5-15.1l14.9,7c2.9,1.4,5.7,0.3,7.1-2.5
                                c1.4-2.9,0.3-5.7-2.5-7.1l-14.9-7c2.4-7.7,2.5-15.3,1.2-22.4l15.6-5.6c1.4-0.5,2.6-1.7,3-2.7C249.3,81.1,249.5,79.4,249,78z
                                M217.7,113.2c-7.5,15.9-26.6,22.7-42.5,15.3c-0.1-0.1-0.3-0.1-0.4-0.2c-3.3-9.6-9.5-17.8-17.5-23.6
                                c-1-6.1-0.2-12.6,2.6-18.7c7.5-15.9,26.6-22.7,42.5-15.3C218.3,78.2,225.2,97.3,217.7,113.2z" />
                            </g>
                          </g>
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </svg>
            </template>
            <template v-else-if="weatherIconMap[weather?.weather[0]?.icon] === 'clear-night'">
              <svg class="w-37 h-37" viewBox="0 0 24 24" fill="gray-700" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M13.589 21.659c-3.873 1.038-8.517-.545-10.98-3.632a1 1 0 0 1 .751-1.623c3.984-.118 6.662-1.485 8.17-4.098 1.51-2.613 1.354-5.616-.535-9.125a1 1 0 0 1 1.03-1.463c3.904.59 7.597 3.82 8.635 7.694 1.43 5.334-1.737 10.818-7.071 12.247z"
                  fill="gray-600" />
              </svg>
            </template>
            <template v-else-if="weatherIconMap[weather?.weather[0]?.icon] === 'partly-cloudy-day'">
              <svg fill="gray-600" class="w-37 h-37" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg"
                xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 256 256" xml:space="preserve">
                <g>
                  <g>
                    <g>
                      <g>
                        <g>
                          <g>
                            <g>
                              <path
                                d="M249,78c-1-2.8-3.9-4.2-6.7-3.2l-15.6,5.6c-3.3-6.8-8.4-12.2-15.1-16.5l7-14.9c1.4-2.9,0.3-5.7-2.5-7.1
                                c-2.9-1.4-5.7-0.3-7.1,2.5l-7,14.9c-7.7-2.4-15.3-2.5-22.4-1.2L174,42.6c-1-2.8-3.9-4.2-6.7-3.2c-2.8,1-4.2,3.9-3.2,6.7
                                l5.6,15.6c-6.8,3.3-12.2,8.4-16.5,15.1l-14.9-7c-2.9-1.4-5.7-0.3-7.1,2.5c-1.4,2.9-0.3,5.7,2.5,7.1l14.9,7
                                c-1.3,4.1-1.9,8.2-2,12.2c-5.6-2.2-11.6-3.4-18-3.4c-24.7,0-45.1,18.3-48.4,42.1c-3.3-1.1-6.7-1.8-10.3-1.8
                                c-18.6,0-33.7,15.1-33.7,33.7c0,0.2,0,0.3,0,0.5c-1.5-0.3-3-0.5-4.6-0.5c-13.2,0-23.8,10.7-23.8,23.8
                                c0,13.2,10.7,23.8,23.8,23.8c0,0,145.6-0.8,146.6-0.8c18.6,0,33.7-15.1,33.7-33.7c0-18.6-15.1-33.7-33.7-33.7
                                c-0.3,0-0.7,0.1-1,0.1c0.1-1.5,0.2-3.1,0.2-4.7c0-1.3-0.1-2.6-0.2-3.9c7.1,2,14.2,2,20.8,0.7l5.6,15.6c1,2.8,3.9,4.2,6.7,3.2
                                c1.4-0.5,2.6-1.7,3-2.7c0.5-1,0.7-2.6,0.1-4l-5.6-15.6c6.8-3.3,12.2-8.4,16.5-15.1l14.9,7c2.9,1.4,5.7,0.3,7.1-2.5
                                c1.4-2.9,0.3-5.7-2.5-7.1l-14.9-7c2.4-7.7,2.5-15.3,1.2-22.4l15.6-5.6c1.4-0.5,2.6-1.7,3-2.7C249.3,81.1,249.5,79.4,249,78z
                                M217.7,113.2c-7.5,15.9-26.6,22.7-42.5,15.3c-0.1-0.1-0.3-0.1-0.4-0.2c-3.3-9.6-9.5-17.8-17.5-23.6
                                c-1-6.1-0.2-12.6,2.6-18.7c7.5-15.9,26.6-22.7,42.5-15.3C218.3,78.2,225.2,97.3,217.7,113.2z" />
                            </g>
                          </g>
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </svg>
            </template>
            <template v-else-if="weatherIconMap[weather?.weather[0]?.icon] === 'partly-cloudy-night'">
              <svg fill="gray-600" class="h-37 w-37" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M20.565,11.182A5.892,5.892,0,0,0,21,9a6.028,6.028,0,0,0-.184-1.453A1,1,0,0,0,19.39,6.9,2.335,2.335,0,0,1,16,4.833a2.3,2.3,0,0,1,.085-.578A1.017,1.017,0,0,0,15.9,3.42a1.051,1.051,0,0,0-.766-.415L15,3A5.957,5.957,0,0,0,9.71,6.222a6.916,6.916,0,0,0-2.005-.216A7.212,7.212,0,0,0,1,13.271,7.737,7.737,0,0,0,8.729,21H18a5.006,5.006,0,0,0,5-5,5.96,5.96,0,0,0-1.758-4.243A6.021,6.021,0,0,0,20.565,11.182ZM14.01,5.123A4.334,4.334,0,0,0,19,9.113a3.782,3.782,0,0,1-.216,1.155,6.011,6.011,0,0,0-4.239.256A6.987,6.987,0,0,0,11.563,7,3.979,3.979,0,0,1,14.01,5.123ZM18,19H8.729A5.735,5.735,0,0,1,3,13.271,5.194,5.194,0,0,1,7.787,8a4.934,4.934,0,0,1,2.08.375,5.1,5.1,0,0,1,3.068,3.858,1,1,0,0,0,1.606.635,3.878,3.878,0,0,1,4.272-.414l.013,0A3.987,3.987,0,0,1,21,16,3,3,0,0,1,18,19Z" />
              </svg>
            </template>
            <template v-else-if="weatherIconMap[weather?.weather[0]?.icon] === 'cloudy'">
              <svg fill="gray-600" class="w-37 h-37" viewBox="0 -1.5 35 35" version="1.1"
                xmlns="http://www.w3.org/2000/svg">
                <!-- <title>cloudy1</title> -->
                <path
                  d="M21.254 17.031c0 0 0.479-6.444-5.427-7.179-5.062-0.517-6.602 4.187-6.602 4.187s-1.524-1.466-3.592-0.269c-1.851 1.143-1.523 3.234-1.523 3.234s-4.11 0.799-4.11 4.99c0.113 4.256 4.437 4.15 4.437 4.15l16.173 0.043c0 0 3.871 0.045 4.576-3.943 0.273-4.353-3.932-5.213-3.932-5.213zM31.254 13.032c0 0 0.479-6.444-5.426-7.18-5.062-0.517-6.664 4.249-6.664 4.249s2.949 1.711 3.074 6.336c1.875 0.563 3.873 2.11 3.936 5.735l4.436 0.016c0 0 3.871 0.045 4.576-3.943 0.273-4.355-3.932-5.213-3.932-5.213z">
                </path>
              </svg>
            </template>
            <template v-else-if="weatherIconMap[weather?.weather[0]?.icon] === 'broken-clouds'">
              <svg class="w-37 h-37" viewBox="0 0 24 24" fill="gray-600" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M3 13.6493C3 16.6044 5.41766 19 8.4 19L16.5 19C18.9853 19 21 16.9839 21 14.4969C21 12.6503 19.8893 10.9449 18.3 10.25C18.1317 7.32251 15.684 5 12.6893 5C10.3514 5 8.34694 6.48637 7.5 8.5C4.8 8.9375 3 11.2001 3 13.6493Z"
                  stroke="gray-900" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </template>
            <template v-else-if="weatherIconMap[weather?.weather[0]?.icon] === 'shower-rain'">
              <svg fill="gray-600" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" id="rain-alt"
                class="icon glyph h-37 w-37">
                <path
                  d="M21,9a4,4,0,0,1-4,4H6A3,3,0,1,1,7.08,7.21a5,5,0,0,1,9-2.09A4.08,4.08,0,0,1,17,5,4,4,0,0,1,21,9ZM16.89,21.45l2-4a1,1,0,1,0-1.78-.9l-2,4a1,1,0,0,0,.44,1.34A.93.93,0,0,0,16,22,1,1,0,0,0,16.89,21.45Zm-8,0,2-4a1,1,0,1,0-1.78-.9l-2,4a1,1,0,0,0,.44,1.34A.93.93,0,0,0,8,22,1,1,0,0,0,8.89,21.45Zm5-2,1-2a1,1,0,1,0-1.78-.9l-1,2a1,1,0,0,0,.44,1.34A.93.93,0,0,0,13,20,1,1,0,0,0,13.89,19.45Zm-8,0,1-2a1,1,0,0,0-1.78-.9l-1,2a1,1,0,0,0,.44,1.34A.93.93,0,0,0,5,20,1,1,0,0,0,5.89,19.45Z">
                </path>
              </svg>
            </template>
            <template v-else-if="weatherIconMap[weather?.weather[0]?.icon] === 'rain'">
              <svg fill="gray-600" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" id="rain-alt"
                class="icon glyph h-37 w-37">
                <path
                  d="M21,9a4,4,0,0,1-4,4H6A3,3,0,1,1,7.08,7.21a5,5,0,0,1,9-2.09A4.08,4.08,0,0,1,17,5,4,4,0,0,1,21,9ZM16.89,21.45l2-4a1,1,0,1,0-1.78-.9l-2,4a1,1,0,0,0,.44,1.34A.93.93,0,0,0,16,22,1,1,0,0,0,16.89,21.45Zm-8,0,2-4a1,1,0,1,0-1.78-.9l-2,4a1,1,0,0,0,.44,1.34A.93.93,0,0,0,8,22,1,1,0,0,0,8.89,21.45Zm5-2,1-2a1,1,0,1,0-1.78-.9l-1,2a1,1,0,0,0,.44,1.34A.93.93,0,0,0,13,20,1,1,0,0,0,13.89,19.45Zm-8,0,1-2a1,1,0,0,0-1.78-.9l-1,2a1,1,0,0,0,.44,1.34A.93.93,0,0,0,5,20,1,1,0,0,0,5.89,19.45Z">
                </path>
              </svg>
            </template>
            <template v-else-if="weatherIconMap[weather?.weather[0]?.icon] === 'thunderstorm'">
              <svg version="1.1" id="Uploaded to svgrepo.com" xmlns="http://www.w3.org/2000/svg"
                xmlns:xlink="http://www.w3.org/1999/xlink" class="h-37 w-37" viewBox="0 0 32 32" xml:space="preserve">
                <path class="stone_een" fill="gray-600" d="M2.015,14.457C1.772,10.64,4.591,7.43,8.252,7.041C9.127,3.572,12.259,1,16,1c4.418,0,8,3.582,8,8
                  c3.366,0,6.085,2.772,5.998,6.158C29.914,18.432,27.14,21,23.865,21H9.141C5.427,21,2.25,18.163,2.015,14.457z M18.694,23H18l1-1h-8
                  l-1.457,2.915C9.293,25.414,9.656,26,10.213,26H12l-1.356,3.39c-0.186,0.466,0.353,0.885,0.758,0.59l7.732-5.624
                  C19.722,23.929,19.42,23,18.694,23z" />
              </svg>
            </template>
            <template v-else-if="weatherIconMap[weather?.weather[0]?.icon] === 'snow'">
              <svg class="w-37 h-37" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
                <path fill="gray-600"
                  d="M208.406 21.47c-54.52 0-98.764 43.37-99.375 97.75l-.124 10.5-10.375-1.314c-2.84-.36-5.616-.53-8.624-.53-38.627 0-70.062 30.928-70.062 69.53 0 38.602 31.522 70.156 70.062 70.156 18.738 0 35.314-7.333 47.906-19.406l6.907-6.625 6.468 7.064c9.322 10.188 22.718 16.53 37.687 16.53 18.546 0 34.354-9.584 43.344-24.28l8.03-13.125 7.938 13.186c14.78 24.543 40.75 40.72 71.406 40.72 26.433 0 49.963-12.282 65.406-31.376l8.25-10.22 6.938 11.157c9.035 14.48 25.154 24.313 43.406 24.313 28.253 0 51.125-22.884 51.125-51.188 0-26-19.45-47.35-44.44-50.656l-10.686-1.406 2.937-10.406c1.892-6.66 3.314-12.756 3.314-18.844 0-38.602-31.523-70.156-70.063-70.156-22.396 0-42.064 10.95-54.905 27.562l-11.813 15.25-4.656-18.72c-10.74-43.247-49.448-75.467-96-75.467zM381.28 297.343l-18.03 4.844 7.03 26.218-26.217-7.03-4.844 18.062 26.217 7.03-19.187 19.188 13.188 13.188 19.187-19.188 7.03 26.22 18.064-4.845-7.033-26.217 26.22 7.03 4.843-18.03-26.22-7.032 19.19-19.186-13.22-13.22-19.188 19.188-7.03-26.218zm-272.06 17.062l-7.032 26.22L83 321.437l-13.22 13.218 19.19 19.188-26.22 7 4.844 18.062 26.22-7.03-7.033 26.218 18.064 4.844 7.03-26.22 19.19 19.188 13.217-13.22-19.186-19.186 26.187-7.03-4.81-18.033-26.22 7 7.03-26.187-18.06-4.844zm135.936 47.625l-3.844 35.69-28.968-21.158-11.03 15.094 28.967 21.156-32.81 14.532 7.56 17.062 32.845-14.53-3.844 35.718 18.564 2 3.844-35.688 29 21.156 11-15.093-29-21.158 32.843-14.53-7.56-17.094-32.814 14.53 3.844-35.687-18.594-2zm202.063 48.314l-8.19 21.125-14.186-17.626-14.563 11.72 14.22 17.623-22.375 3.5 2.875 18.47 22.375-3.5-8.156 21.124 17.405 6.72 8.156-21.094L459 486.03l14.563-11.717-14.22-17.625 22.376-3.5-2.876-18.47-22.375 3.5 8.186-21.124-17.437-6.75z" />
              </svg>
            </template>
            <template v-else-if="weatherIconMap[weather?.weather[0]?.icon] === 'mist'">
              <svg class="h-37 w-37" viewBox="0 0 24 24" fill="gray-600" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M6.7619 7.64706C6.7619 4.52827 9.32028 2 12.4762 2C15.4159 2 17.8371 4.19371 18.1551 7.01498C20.393 7.78024 22 9.88113 22 12.3529C22 13.412 21.705 14.403 21.1917 15.25H22C22.4142 15.25 22.75 15.5858 22.75 16C22.75 16.4142 22.4142 16.75 22 16.75H2C1.58579 16.75 1.25 16.4142 1.25 16C1.25 15.5858 1.58579 15.25 2 15.25H2.27095C2.09578 14.7878 2 14.2873 2 13.7647C2 11.4256 3.91878 9.52941 6.28571 9.52941C6.56983 9.52941 6.8475 9.55673 7.11616 9.60887C6.88706 8.9978 6.7619 8.33687 6.7619 7.64706Z"
                  fill="#1C274C" />
                <path
                  d="M5 18.25C4.58579 18.25 4.25 18.5858 4.25 19C4.25 19.4142 4.58579 19.75 5 19.75H19C19.4142 19.75 19.75 19.4142 19.75 19C19.75 18.5858 19.4142 18.25 19 18.25H5Z"
                  fill="#1C274C" />
                <path
                  d="M8 21.25C7.58579 21.25 7.25 21.5858 7.25 22C7.25 22.4142 7.58579 22.75 8 22.75H16C16.4142 22.75 16.75 22.4142 16.75 22C16.75 21.5858 16.4142 21.25 16 21.25H8Z"
                  fill="#1C274C" />
              </svg>
            </template>
          </div>
        </div>

        <div class="flex xl:gap-6 lg:gap-6 md:gap-6 gap-4"> <!--flex -->
          <div v-for="card in cautionCards" :key="card.label"
            :class="card.bgColor + ' flex xl:flex-row lg:flex-row md:flex-row flex-col items-center xl:p-4 lg:p-4 md:p-4 p-2 rounded-lg shadow-md text-white xl:h-40 lg:h-40 md:h-40 h-20 xl:w-full lg:w-full md:w-full w-76vw'">
            <svg v-if="card.icon" :class="card.iconColor + ' w-10 h-10 mr-4'" fill="none" stroke="currentColor"
              viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="card.icon"></path>
            </svg>
            <div class="text-gray-800 xl:block lg:block md:block flex gap-6 items-center">
              <div class="text-lg font-semibold">{{ card.label }}</div>
              <div class="text-2xl font-bold">{{ card.value }}</div>
            </div>
          </div>
        </div>
      </div>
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


<!-- The Things Network -->
