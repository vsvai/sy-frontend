<!-- eslint-disable @typescript-eslint/consistent-type-imports -->
<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";
import { watch } from "vue";
import { storeToRefs } from "pinia";
import Account from "./Account.vue";
import { fetchOrganizations, fetchProfile } from "~/service/api";
import { useAuthStore } from "~/stores/authStore";
import WarningDialog from "./WarningDialog.vue";
import useNotifyStore from "~/stores/notifyStore";

const {viewDialog} = storeToRefs(useNotifyStore());
const router = useRouter();
const { selectedOrganization, } = storeToRefs(useAuthStore());

const { data: organizations } = useQuery({
  queryKey: ["organizations"],
  queryFn: fetchOrganizations,
  refetchOnWindowFocus: true,
  staleTime: Infinity,
});

const org = computed(() => {
  return organizations.value?.find(org => org.id === selectedOrganization.value) || null;
});

const { data: profile } = useQuery({
  queryKey: ["profile"],
  queryFn: fetchProfile,
  refetchOnWindowFocus: false,
  staleTime: Infinity,
});
const profileData = ref({ name: '', email: '', access_level: 3, photo: '', phoneNumber: '' });

watch(profile, (newProfile) => {
  if (newProfile) {
    profileData.value = {
      name: newProfile.name || 'Unknown User', // Adjust based on the actual response structure
      email: newProfile.email || 'No email provided', // Adjust based on the actual response structure
      access_level: newProfile.access_level || 3,
      photo: newProfile.photo || '',
      phoneNumber: newProfile.phoneNumber || '',
    };
  }
}, { immediate: true });
const { localOrg } = useAuthStore();

watch(organizations, (value) => {
  console.log(value, "selectedOrganization");
  if (!value) return;
  const localOrganization = localOrg()
  if (localOrganization) {
    console.log(localOrganization);
    
    selectedOrganization.value = localOrganization;
    return;
  }
  selectedOrganization.value = value[0].id;
});


const heading = ref("");
watch(() => router.currentRoute.value.name, (newName) => {
  switch (newName) {
    case "dashboard":
      heading.value = "Dashboard";
      break;
    case "robots":
      heading.value = "Robots";
      break;
    case "block":
      heading.value = "Blocks";
      break;
    case "account":
      heading.value = "Account";
      break;
    default:
      heading.value = "Dashboard";
      break;
  }
}, { immediate: true });

let showAccountModal = ref(false);
const showAccount = () => {
  if (showAccountModal.value === true) {
    showAccountModal.value = false;
  } else {
    showAccountModal.value = true;
  }
}

const closeEditModal = () => {
  showAccountModal.value = false;
};
const authStore = useAuthStore();

const count = ref("open");

const logOut = () => {
  authStore.logout();
  router.push({ name: "login" });
};
const showWarn = ref(false);
const showLogout = () => {
  showWarn.value = !showWarn.value;
}
</script>

<script lang="ts">
export default {
  name: "NavBar",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <header
    class="flex flex-wrap md:justify-start items-center md:flex-nowrap z-50 w-full h-18 shadow-md bg-white text-sm py-3 md:py-0 dark:bg-gray-800">
    <div class="max-w-[95rem] w-full mx-auto px-4" aria-label="Global">
      <div class="md:flex md:items-center md:justify-between">
        <div class="flex items-center justify-between">
          <a class="flex-none text-2xl font-semibold text-gray-800 tracking-wide" href="#" aria-label="Brand">{{ org?.name ?? 'DashBoard' }}
          </a>
          <div class="md:hidden">
            <button type="button"
              class="hs-collapse-toggle p-2 inline-flex justify-center items-center gap-2 rounded-md border font-medium bg-white text-gray-700 shadow-sm align-middle hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-600 transition-all text-sm dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-gray-700 dark:text-gray-400 dark:hover:text-white dark:focus:ring-offset-gray-800"
              data-hs-collapse="#navbar-collapse-with-animation" aria-controls="navbar-collapse-with-animation"
              aria-label="Toggle navigation">
              <svg class="hs-collapse-open:hidden w-4 h-4" width="16" height="16" fill="currentColor"
                viewBox="0 0 16 16">
                <path fill-rule="evenodd"
                  d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5z" />
              </svg>
              <svg class="hs-collapse-open:block hidden w-4 h-4" width="16" height="16" fill="currentColor"
                viewBox="0 0 16 16">
                <path
                  d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z" />
              </svg>
            </button>
          </div>
        </div>
        <Account v-if="showAccountModal" @close="closeEditModal" />
       
        <div id="navbar-collapse-with-animation" class="hs-collapse hidden overflow-hidden
           transition-all duration-300 basis-full grow md:block">
          <div class="overflow-hidden overflow-y-auto max-h-[75vh] scrollbar-y">
            <div
              class="flex flex-col py-1 gap-x-3 divide-y divide-dashed divide-gray-200 md:flex-row md:items-center md:justify-end md:gap-x-2 md:mt-0 md:pl-2 md:divide-y-0 md:divide-solid dark:divide-gray-700">
              <div class="w-48 mx-4 relative">
                <label for="organization" class="absolute top-1.5 left-2 block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  <svg class="w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" style="fill: rgba(0, 0, 0, 1);"><path d="M19 2H9c-1.103 0-2 .897-2 2v6H5c-1.103 0-2 .897-2 2v9a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V4c0-1.103-.897-2-2-2zM5 12h6v8H5v-8zm14 8h-6v-8c0-1.103-.897-2-2-2H9V4h10v16z"></path><path d="M11 6h2v2h-2zm4 0h2v2h-2zm0 4.031h2V12h-2zM15 14h2v2h-2zm-8 .001h2v2H7z"></path></svg>
                </label>
                <select v-model="selectedOrganization" id="organization"
                  class="py-2 px-8 block w-full border border-2 border-black rounded-full shadow-sm text-sm bg-white dark:bg-gray-800 dark:border-gray-600 text-black dark:text-gray-100 focus:border-#66b741 focus:ring focus:ring-blue-200 focus:ring-opacity-50 disabled:opacity-50 disabled:pointer-events-none">
                  <option v-for="org of organizations" :key="org.id" :value="org.id">
                    {{ org.name }}
                  </option>
                </select>
              </div>
              <div class="hs-dropdown [--strategy:static] sm:[--strategy:fixed] [--adaptive:none]">
                <button id="hs-navbar-example-dropdown" type="button" @click="showLogout"
                  class="hs-dropdown-toggle flex items-center gap-2 border-2 border-black rounded-full py-1 px-2 w-full text-black hover:text-gray-800 focus:outline-none font-medium focus:border-#66b741"
                  aria-haspopup="menu" aria-expanded="false" aria-label="Mega Menu">
                 
                  <img v-if="profileData?.photo" :src="profileData?.photo" class="w-7 h-7 rounded-full"/> 
                  <div v-if="!profileData?.photo" class="w-7 h-7 rounded-full bg-green-800 flex justify-center items-center text-gray-200 p-2">{{ profileData?.name[0] ?? 'A'}}</div>
                  <p>{{ profileData?.name ?? 'Unknown User'}}</p>
                  <svg
                    class="hs-dropdown-open:-rotate-180 sm:hs-dropdown-open:rotate-0 duration-300 ms-1 shrink-0 size-4"
                    xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                <div
                  class="p-3 hs-dropdown-menu transition-[opacity,margin] ease-in-out duration-[150ms] hs-dropdown-open:opacity-0 opacity-100 sm:w-56 z-998 bg-white sm:shadow-md rounded-lg p-1 space-y-1 dark:bg-neutral-800 sm:dark:border dark:border-neutral-700 dark:divide-neutral-700 before:absolute mr-5 top-full sm:border before:-top-5 before:start-0 before:w-full before:h-5 hidden"
                  role="menu" aria-orientation="vertical" aria-labelledby="hs-navbar-example-dropdown">
                  <div class="mb-6 font-light">
                    <div class="flex items-center flex-wrap gap-2 mb-3">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                        stroke="currentColor" class="w-5 h-5">
                        <path stroke-linecap="round" stroke-linejoin="round"
                          d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                      </svg>
                      <p class="text-sm">{{ profileData?.email }}</p>
                    </div>
                    <div class="flex items-center gap-2 mb-3" v-if="profileData?.access_level === 1">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                        stroke="currentColor" class="w-5 h-5">
                        <path stroke-linecap="round" stroke-linejoin="round"
                          d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                      </svg>
                      Super Admin
                    </div>
                    <div class="flex items-center gap-2 mb-3" v-if="profileData?.access_level === 2">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                        stroke="currentColor" class="w-5 h-5">
                        <path stroke-linecap="round" stroke-linejoin="round"
                          d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                      </svg>
                      Org Admin
                    </div>
                    <div class="flex items-center gap-2 mb-3" v-if="profileData?.access_level === 3">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                        stroke="currentColor" class="w-5 h-5">
                        <path stroke-linecap="round" stroke-linejoin="round"
                          d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                      </svg>
                      Member
                    </div>
                    <div class="flex items-center flex-wrap gap-2 mb-3" v-if="profileData?.phoneNumber">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
                      </svg>
                      <p class="text-sm">{{ '+91 ' + profileData?.phoneNumber}}</p>
                    </div>
                    <hr>
                  </div>
                  <p @click="showAccount"
                    class="flex items-center gap-x-3.5 py-2 px-3 rounded-lg text-sm text-gray-800 bg-gray-100 hover:bg-gray-300 hover:cursor-pointer focus:outline-none focus:bg-gray-100 dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-neutral-300 dark:focus:bg-neutral-700 dark:focus:text-neutral-300">
                    <img v-if="profileData?.photo" :src="profileData?.photo" class="w-7 h-7 rounded-full"/>
                    <div v-if="!profileData?.photo" class="w-7 h-7 rounded-full bg-green-800 flex justify-center items-center text-gray-200 p-2">{{ profileData?.name[0] ?? 'A'}}</div>
                    View Profile
                  </p>
                  <p @click="() => viewDialog = 'logout'" class="flex items-center gap-x-3.5 py-2 px-3 pl-4 rounded-lg text-sm text-gray-800 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:bg-gray-100 dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-neutral-300 dark:focus:bg-neutral-700 dark:focus:text-neutral-300">
                      <span class="w-45 inline-flex gap-3 items-center text-sm text-gray-800 rounded-lg hover:cursor-pointer">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
                        </svg>
                        <p class="md:block lg:block xl:block hidden">Logout</p>
                      </span>
                  </p>
                </div>
              </div>
              <div
                class="hs-dropdown [--strategy:static] md:[--strategy:absolute] [--adaptive:none] md:[--trigger:hover] py-3 md:py-6">
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>
