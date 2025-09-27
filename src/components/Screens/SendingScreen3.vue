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

const { data: dailyData, isLoading: loadDailyData , refetch: refetchDailyData} = useQuery({
  queryKey: ["dailyData", selectedOrganization.value],
  queryFn: () => fetchDailyData(selectedOrganization.value ?? ''),
  enabled: !!selectedOrganization.value,
  staleTime: 60000,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
});

console.log(dailyData.value);


const { data: org, isLoading, refetch: refetchOrg } = useQuery({
  queryKey: ["org", selectedOrganization.value],
  queryFn: () => fetchOrganization(selectedOrganization.value ?? ''),
  refetchOnWindowFocus: true,
  staleTime: Infinity,
});

const activeRobots = computed(() => dailyData.value?.robotCount || 0);
const totalPanelsCleaned = computed(() => {
  console.log(dailyData.value);
  return dailyData.value?.totalPanelsCleaned || 0; 
});
const totalPanelsCount = computed(() => dailyData.value?.panelCount || 0);

watch(selectedOrganization, ()=>{
  refetchDailyData();
  refetchOrg();
});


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
    value: 1,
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

// <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
//   <path d="M10.75 5c.92 0 1.67-.75 1.67-1.67 0-.92-.75-1.67-1.67-1.67-.92 0-1.67.75-1.67 1.67 0 .92.75 1.67 1.67 1.67zm0 1.5a3.17 3.17 0 00-3.17 3.17v4.33h-1.67v2.5H6a1.5 1.5 0 010 3h4v-2h-3.33v-1H8.5v-3h1.5v2.83l2.67 2.67c.57.57 1.33.57 1.83 0l2.67-2.67v-2.83h1.5V17h1.17v1h-3.33v2h4a1.5 1.5 0 010 3h-4v-2h-1.67v-1.5h1.67v-4.33a3.17 3.17 0 00-3.17-3.17zm0-1.5a4.67 4.67 0 00-4.67 4.67v6.17a4.67 4.67 0 109.33 0v-6.17a4.67 4.67 0 00-4.66-4.67z"/>
// </svg>

// Fake data for activity logs
const activityLogs = ref([
  {
    id: '1',
    message: 'Robot 1 started cleaning cycle.',
    timestamp: '08:00 AM',
    icon: "M12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3ZM14.5 9.5L9 15M10 9H14.6717C14.853 9 15 9.14703 15 9.32837V14",
    iconColor: 'text-green-500',
    state: 'running-right',
  },
  {
    id: '2',
    message: 'Robot 1 coming back.',
    timestamp: '09:30 AM',
    icon: 'M12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21ZM9.5 14.5L15 9M14 15H9.32833C9.147 15 9 14.853 9 14.6716V10',
    iconColor: 'text-blue-500',
    state: 'running-back',
  },
  {
    id: '3',
    message: 'Robot 1 encountered an obstacle.',
    timestamp: '10:15 AM',
    icon: 'M18.364 18.364A9 9 0 0 0 5.636 5.636m12.728 12.728A9 9 0 0 1 5.636 5.636m12.728 12.728L5.636 5.636',
    iconColor: 'text-red-500',
    state: 'stopped',
  },
  {
    id: '4',
    message: 'Robot 1 started cleaning cycle.',
    timestamp: '08:00 AM',
    icon: "M12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3ZM14.5 9.5L9 15M10 9H14.6717C14.853 9 15 9.14703 15 9.32837V14",
    iconColor: 'text-green-500',
    state: 'running-right',
  },
  {
    id: '5',
    message: 'Robot 1 coming back.',
    timestamp: '09:30 AM',
    icon: 'M12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21ZM9.5 14.5L15 9M14 15H9.32833C9.147 15 9 14.853 9 14.6716V10',
    iconColor: 'text-blue-500',
    state: 'running-back',
  },
  {
    id: '6',
    message: 'Robot 1 encountered an obstacle.',
    timestamp: '10:15 AM',
    icon: 'M18.364 18.364A9 9 0 0 0 5.636 5.636m12.728 12.728A9 9 0 0 1 5.636 5.636m12.728 12.728L5.636 5.636',
    iconColor: 'text-red-500',
    state: 'stopped',
  },
  {
    id: '7',
    message: 'Robot 1 coming back.',
    timestamp: '09:30 AM',
    icon: 'M12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21ZM9.5 14.5L15 9M14 15H9.32833C9.147 15 9 14.853 9 14.6716V10',
    iconColor: 'text-blue-500',
    state: 'running-back',
  },
  {
    id: '8',
    message: 'Robot 1 started cleaning cycle.',
    timestamp: '08:00 AM',
    icon: "M12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3ZM14.5 9.5L9 15M10 9H14.6717C14.853 9 15 9.14703 15 9.32837V14",
    iconColor: 'text-green-500',
    state: 'running-right',
  },
]);

let showModal = ref(false);
const showActivityModal = () => {
  showModal.value = !showModal.value;
}

</script>
<template>
    <div class="px-6 pt-5 pb-6">
      <div class="flex gap-6"><!--flex -->
        <div class="w-60vw"> 
          <div class="flex gap-6 mb-6"> <!--flex -->
            <div
          v-for="card in summaryCards"
          :key="card.label"
          :class="card.bgColor + ' flex items-center p-4 rounded-lg shadow-md text-white w-25vw'"
        >
          <svg
            v-if="card.icon"
            :class="card.iconColor + ' w-10 h-10 mr-4'"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              :d="card.icon"
            ></path>
          </svg>
          <div class="text-gray-800">
            <div class="text-lg font-semibold">{{ card.label }}</div>
            <div class="text-2xl font-bold">{{ card.value }}</div>
          </div>
            </div>
          </div>
          <div class="bg-gray-50 lg:h-60 md:h-60 xl:h-60 h-60 lg:w-full md:w-full xl:w-full rounded-xl pb-4 shadow-md mb-6 cursor-pointer">
            <div class="flex justify-between px-5 p-3 rounded-t-xl">
              <div class="text-lg">
                Weekkly Run
              </div>
              <div class="text-lg">
                22
              </div>
            </div>
            <div class="h-[80%] w-[90%] mx-auto">
              <Line :data="{
                labels: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
                datasets: [
                  {
                    label: 'Analytics',
                    // data: weekRunData,
                    data: [14, 31, 22, 34, 53, 26, 36],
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
              }"/>
            </div>
          </div>
          <div class="bg-gray-50 p-4 pb-8 rounded-lg shadow-md h-40">
          <div class="flex justify-between">
            <h2 class="text-xl font-semibold mb-4">Activity Log</h2>
            <button @click="showActivityModal" class="text-sm font-semibold p-2 bg-gray-200 mb-4 rounded-lg">Open</button>
            <ActivityModal v-if="showModal" :data="activityLogs"/>
          </div>
          <div class="overflow-y-auto h-80%">
            <ul>
              <li v-for="log in activityLogs" :key="log.id" class="mb-2">
                <div class="flex items-center">
                  <div class="bg-gray-200 p-2 rounded-full mr-4 mb-2">
                    <svg
                      :class="log.iconColor + ' w-6 h-6'"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        :d="log.icon"
                      ></path>
                    </svg>
                  </div>
                  <div class="w-full flex justify-between">
                    <div class="mb-2">
                      <div class="font-bold">{{ log.message }}</div>
                      <div class="text-gray-600 text-sm">{{ log.timestamp }} • {{ 28 }}&deg;C</div>
                    </div>
                    <div class="text-gray-600 text-sm mb-2 mr-8">
                      <div class="mb-2 flex gap-2 items-center">
                        <svg class="h-4 w-4" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
                          <path class="success" d="m 5 7 v 6 h 3 v -1 c 0 -0.53125 0.210938 -1.039062 0.585938 -1.414062 l 2.414062 -2.414063 v -1.171875 z m 0 0" fill="green-500"/>
                          <path d="m 7 0 c -1 0 -1 1 -1 1 v 1 h -1 s -0.707031 -0.015625 -1.445312 0.355469 c -0.742188 0.371093 -1.554688 1.3125 -1.554688 2.644531 v 8 s -0.015625 0.707031 0.355469 1.449219 c 0.371093 0.738281 1.3125 1.550781 2.644531 1.550781 h 5 v -2 h -5 c -0.554688 0 -1 -0.445312 -1 -1 v -8 c 0 -0.554688 0.445312 -1 1 -1 h 6 c 0.554688 0 1 0.445312 1 1 v 2 h 2 v -2 c 0 -1.332031 -0.8125 -2.273438 -1.550781 -2.644531 c -0.742188 -0.371094 -1.449219 -0.355469 -1.449219 -0.355469 h -1 v -1 c 0 -1 -1 -1 -1 -1 z m 6 8 v 0.007812 c -0.265625 -0.003906 -0.519531 0.101563 -0.707031 0.285157 l -3 3 c -0.1875 0.1875 -0.292969 0.441406 -0.292969 0.707031 v 1 h 3.132812 l -0.964843 1.445312 c -0.105469 0.164063 -0.164063 0.359376 -0.160157 0.554688 h -0.007812 v 1 h 1 v -0.003906 c 0.265625 0 0.519531 -0.101563 0.707031 -0.289063 l 3 -3 c 0.1875 -0.1875 0.289063 -0.441406 0.289063 -0.707031 h 0.003906 v -1 h -3.128906 l 0.960937 -1.445312 c 0.109375 -0.164063 0.167969 -0.359376 0.167969 -0.554688 v -1 z m 0 0" fill="green-700"/>
                      </svg> <span class="text-3">10V</span>
                      </div>
                      <div class="flex gap-1.3 items-center">
                        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="blue-600" data-name="025_SCIENCE" id="_025_SCIENCE" xmlns="http://www.w3.org/2000/svg"><path class="cls-1" d="M11,17H3a1,1,0,0,1-1-1V4A1,1,0,0,1,3,3h8a1,1,0,0,1,0,2H4V15h7a1,1,0,0,1,0,2Z"/><path class="cls-1" d="M11,9H3A1,1,0,0,1,3,7h8a1,1,0,0,1,0,2Z"/><path class="cls-1" d="M11,13H3a1,1,0,0,1,0-2h8a1,1,0,0,1,0,2Z"/><path class="cls-1" d="M7,17a1,1,0,0,1-1-1V4A1,1,0,0,1,8,4V16A1,1,0,0,1,7,17Z"/><path class="cls-1" d="M11,22H8a1,1,0,0,1,0-2h2V4a1,1,0,0,1,2,0V21A1,1,0,0,1,11,22Z"/><path class="cls-1" d="M16.5,18a1,1,0,0,1-.82-1.57L18.08,13H15.5a1,1,0,0,1-.89-.54,1,1,0,0,1,.07-1l3.5-5a1,1,0,0,1,1.64,1.14L17.42,11H20a1,1,0,0,1,.89.54,1,1,0,0,1-.07,1l-3.5,5A1,1,0,0,1,16.5,18Z"/></svg> 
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
        <div class="w-40vw">
          <div class="relative h-89 p-5 text-gray-800 flex flex-col justify-between bg-gradient-to-r from-violet-100 to-violet-300 rounded-xl shadow-md mb-6 cursor-pointer">
            <div class="text-lg">
              {{ formatDate() }}
            </div>
            <div class="text-lg relative">
              <span class="text-4xl font-bold"><span class="text-sm text-gray-600 font-light absolute top-[-20px]">{{ org?.address }}</span><span>27°C</span></span>
            </div>
            <div class="text-lg flex items-center justify-between">
              <div>Wind: 1.2 km/h</div>
              <div>Humidity: 71%</div>
            </div>
            <div class="absolute top-10 right-10 w-32 h-32 opacity-80">
              <svg fill="gray-600" class="h-37 w-37" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" 
                  viewBox="0 0 256 256" xml:space="preserve">
                <g>
                  <g>
                    <g>
                      <g>
                        <g>
                          <g>
                            <g>
                              <path d="M249,78c-1-2.8-3.9-4.2-6.7-3.2l-15.6,5.6c-3.3-6.8-8.4-12.2-15.1-16.5l7-14.9c1.4-2.9,0.3-5.7-2.5-7.1
                                c-2.9-1.4-5.7-0.3-7.1,2.5l-7,14.9c-7.7-2.4-15.3-2.5-22.4-1.2L174,42.6c-1-2.8-3.9-4.2-6.7-3.2c-2.8,1-4.2,3.9-3.2,6.7
                                l5.6,15.6c-6.8,3.3-12.2,8.4-16.5,15.1l-14.9-7c-2.9-1.4-5.7-0.3-7.1,2.5c-1.4,2.9-0.3,5.7,2.5,7.1l14.9,7
                                c-1.3,4.1-1.9,8.2-2,12.2c-5.6-2.2-11.6-3.4-18-3.4c-24.7,0-45.1,18.3-48.4,42.1c-3.3-1.1-6.7-1.8-10.3-1.8
                                c-18.6,0-33.7,15.1-33.7,33.7c0,0.2,0,0.3,0,0.5c-1.5-0.3-3-0.5-4.6-0.5c-13.2,0-23.8,10.7-23.8,23.8
                                c0,13.2,10.7,23.8,23.8,23.8c0,0,145.6-0.8,146.6-0.8c18.6,0,33.7-15.1,33.7-33.7c0-18.6-15.1-33.7-33.7-33.7
                                c-0.3,0-0.7,0.1-1,0.1c0.1-1.5,0.2-3.1,0.2-4.7c0-1.3-0.1-2.6-0.2-3.9c7.1,2,14.2,2,20.8,0.7l5.6,15.6c1,2.8,3.9,4.2,6.7,3.2
                                c1.4-0.5,2.6-1.7,3-2.7c0.5-1,0.7-2.6,0.1-4l-5.6-15.6c6.8-3.3,12.2-8.4,16.5-15.1l14.9,7c2.9,1.4,5.7,0.3,7.1-2.5
                                c1.4-2.9,0.3-5.7-2.5-7.1l-14.9-7c2.4-7.7,2.5-15.3,1.2-22.4l15.6-5.6c1.4-0.5,2.6-1.7,3-2.7C249.3,81.1,249.5,79.4,249,78z
                                M217.7,113.2c-7.5,15.9-26.6,22.7-42.5,15.3c-0.1-0.1-0.3-0.1-0.4-0.2c-3.3-9.6-9.5-17.8-17.5-23.6
                                c-1-6.1-0.2-12.6,2.6-18.7c7.5-15.9,26.6-22.7,42.5-15.3C218.3,78.2,225.2,97.3,217.7,113.2z"/>
                            </g>
                          </g>
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </svg>
            </div>
          </div>

          <div class="flex gap-6"> <!--flex -->
            <div
                v-for="card in cautionCards"
                :key="card.label"
                :class="card.bgColor + ' flex items-center p-4 rounded-lg shadow-md text-white h-40 w-full'"
              >
                <svg
                  v-if="card.icon"
                  :class="card.iconColor + ' w-10 h-10 mr-4'"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    :d="card.icon"
                  ></path>
                </svg>
                <div class="text-gray-800">
                  <div class="text-lg font-semibold">{{ card.label }}</div>
                  <div class="text-2xl font-bold">{{ card.value }}</div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>


<!-- The Things Network -->