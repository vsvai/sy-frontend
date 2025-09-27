<script setup lang="ts">
import { Ref, ref } from 'vue';
import FixedModal from './FixedModal.vue';
import { useMutation, useQuery } from '@tanstack/vue-query';
import { fetchBlocks, fetchOrganizations, fetchProfile, fetchRobot, updateRobot } from '~/service/api';
import { storeToRefs } from 'pinia';
import useNotifyStore from "~/stores/notifyStore";
import { AxiosError } from 'axios';
const { setSuccess, setError } = useNotifyStore();
const emit = defineEmits(["dataRefetch"]);

const { robotId, onClose } = defineProps<{
    robotId: string;
    onClose: Function;
}>();

const { selectedOrganization } = storeToRefs(useAuthStore());
interface ErrorResponseData {
error: string;
}
type RobotMutationError = AxiosError<ErrorResponseData>;
  
const showExistError = ref(false);
const existNameError = ref('Name is already exists');

const { data: organizations } = useQuery({
  queryKey: ["organizations"],
  queryFn: fetchOrganizations,
  refetchOnWindowFocus: true,
  staleTime: Infinity,
});
// Fetch user data
const { data: profile, isLoading } = useQuery({
  queryKey: ["profile"],
  queryFn: fetchProfile,
  refetchOnWindowFocus: false,
  staleTime: Infinity,
});

// const { data: blocks } = useQuery({
//   queryKey: ["blocks", selectedOrganization.value],
//   queryFn: () => fetchBlocks(selectedOrganization.value ?? ''),
//   enabled: !!selectedOrganization.value,
//   refetchOnWindowFocus: false,
//   staleTime: Infinity,
// });

const { data: robot, isLoading: usersLoading, refetch: refetchRobot } = useQuery({
  queryKey: ["robot", robotId],
  queryFn: () => fetchRobot(robotId ?? ''),
  refetchOnWindowFocus: true,
  staleTime: Infinity,
});

console.log(robot);


// addOrganization mutation
const { mutate: editRobot, isLoading: isUpdating } = useMutation(updateRobot, {
  onSuccess: (data) => {
    console.log('Robot updated successfully:', data);
    setSuccess("Robot updated successfully!");
    // refetchRobot();
    closeModal();
    emit('dataRefetch');
  },
  onError: (err: RobotMutationError) => {
    // console.error('Error adding Robot:', err);
    if(err.response?.data.error === "Robot with the same name already exists in the organization"){
      setError(err.response?.data.error);
      showExistError.value = true;
    }else{
      closeModal();
      setError(err.response?.data.error ?? 'Error occured in updating robot');
      showExistError.value = false;
    }
  },
});

// Form data ref, initially populated with fetched robot data
const formData = ref({
  name: '',
  deviceEUI: '',
  panels_count: 0,
  software_version: '',
  hardware_version: '',
  is_active: false,
  drive_speed: 0,
  brush_speed: 0,
  address: '',
  connection_type: 'wifi',
  blockId: '',
  organizationId: '',
});

// Watch for changes in robot data and update formData
watch(robot, (newRobot) => {
  if (newRobot) {
    formData.value = {
      name: newRobot.name || '',
      deviceEUI: newRobot.deviceEUI || '',
      panels_count: newRobot.panels_count || 0,
      software_version: newRobot.software_version || '',
      hardware_version: newRobot.hardware_version || '',
      is_active: newRobot.is_active || false,
      drive_speed: newRobot.drive_speed || 0,
      brush_speed: newRobot.brush_speed || 0,
      address: newRobot.address || '',
      connection_type: newRobot.connection_type || 'wifi',
      blockId: newRobot.blockId || '',
      organizationId: newRobot.organizationId || '',
    };
  }
}, { immediate: true });

const { data: blocks, refetch: refetchBlocks } = useQuery({
  queryKey: ["blocks", formData.value.organizationId],
  queryFn: () => fetchBlocks(formData.value.organizationId ?? ''),
  enabled: !!formData.value.organizationId,
  refetchOnWindowFocus: false,
  staleTime: Infinity,
});

watch(() => formData.value.organizationId, () => {
  if(formData.value.organizationId){
    refetchBlocks();
  }
})

const validationErrors = ref({
  name: '',
  panels_count: '',
  software_version: '',
  hardware_version: '',
  drive_speed: '',
  brush_speed: '',
  organizationId: '',
  blockId: '',
});

const validateForm = () => {
  let valid = true;
  // Reset validation errors
  Object.keys(validationErrors.value).forEach(key => validationErrors.value[key] = '');

  if (!formData.value.name) {
    validationErrors.value.name = 'Name is required';
    console.log("name is required");
    
    valid = false;
  }
  if (!formData.value.panels_count) {
    validationErrors.value.panels_count = 'Panels count is required';
    valid = false;
  }
  if (!formData.value.software_version) {
    validationErrors.value.software_version = 'Software version is required';
    valid = false;
  }
  if (!formData.value.hardware_version) {
    validationErrors.value.hardware_version = 'Hardware version is required';
    valid = false;
  }
  if (formData.value.drive_speed === null) {
    validationErrors.value.drive_speed = 'Drive speed is required';
    valid = false;
  }
  if (formData.value.brush_speed === null) {
    validationErrors.value.brush_speed = 'Brush speed is required';
    valid = false;
  }
  if (!formData.value.organizationId) {
    validationErrors.value.organizationId = 'Organization is required';
    valid = false;
  }
  if (!formData.value.blockId) {
    validationErrors.value.blockId = 'Block is required';
    valid = false;
  }

  return valid;
}


const handleSubmit = () => {
  if(validateForm()){
    editRobot({
      id: robotId, // Ensure the robot ID is included
      ...formData.value, // Send the updated form data
    });
  }
};

// Close modal
const closeModal = () => {
  onClose();
};

const isSubmitted: Ref<Boolean> = ref(false);

const isOpen = () => {
  isSubmitted.value = true;
};


</script>
<script lang="ts">
export default {
  name: "Org",
  inheritAttrs: false,
  customOptions: {},
};
</script>
<template>
  <FixedModal :issubmitted="isSubmitted" heading="Edit Robot" button="" @open="isOpen">
    <div class="bg-white p-3 rounded-lg w-2xl ">
        <div v-if="!isLoading && profile?.access_level < 2">
      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- First Row -->
        <div class="grid grid-cols-2 gap-6">
          <div>
            <label for="name" class="block text-sm font-medium text-gray-700">Name</label>
            <input v-model="formData.name" id="name" type="text" class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
            <p v-if="validationErrors.name" class="text-red-600 text-sm mt-1">{{ validationErrors.name }}</p>
            <p v-if="showExistError" class="text-red-600 text-sm mt-1">{{ existNameError }}</p>
          </div>
          <div>
            <label for="panels_count" class="block text-sm font-medium text-gray-700">Panels Count</label>
            <input v-model.number="formData.panels_count" id="panels_count" type="number" class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
            <p v-if="validationErrors.panels_count" class="text-red-600 text-sm mt-1">{{ validationErrors.panels_count }}</p>
          </div>
        </div>

        <!-- Second Row -->
        <div class="grid grid-cols-2 gap-6">
          <div>
            <label for="hardware_version" class="block text-sm font-medium text-gray-700">Hardware Version</label>
            <input v-model="formData.hardware_version" id="hardware_version" type="text" class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
            <p v-if="validationErrors.hardware_version" class="text-red-600 text-sm mt-1">{{ validationErrors.hardware_version }}</p>
          </div>

          <div>
            <label for="software_version" class="block text-sm font-medium text-gray-700">Software Version</label>
            <input v-model="formData.software_version" id="software_version" type="text" class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
            <p v-if="validationErrors.software_version" class="text-red-600 text-sm mt-1">{{ validationErrors.software_version }}</p>
          </div>
        </div>

        <!-- Third Row -->
        <div class="grid grid-cols-2 gap-6">
            <div>
              <label for="orgId" class="block text-sm font-medium text-gray-700">Organization</label>
              <select v-model="formData.organizationId" id="orgId" class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
                <option disabled value="">Select Organization</option>
                <option v-for="org in organizations" :key="org.id" :value="org.id">
                  {{ org.name }}
                </option>
              </select>
              <p v-if="validationErrors.organizationId" class="text-red-600 text-sm mt-1">{{ validationErrors.organizationId }}</p>
            </div>
            <div>
            <label for="address" class="block text-sm font-medium text-gray-700">Address</label>
            <input v-model="formData.address" id="address" type="text" class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
          </div>
          
        </div>
        <div class="grid grid-cols-2 gap-6">
          <div>
            <label for="hardware_version" class="block text-sm font-medium text-gray-700">Brush Speed</label>
            <input v-model="formData.brush_speed" id="hardware_version" type="number" class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
            <p v-if="validationErrors.brush_speed" class="text-red-600 text-sm mt-1">{{ validationErrors.brush_speed }}</p>
          </div>

          <div>
            <label for="software_version" class="block text-sm font-medium text-gray-700">Drive Speed</label>
            <input v-model="formData.drive_speed" id="software_version" type="number" class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
            <p v-if="validationErrors.drive_speed" class="text-red-600 text-sm mt-1">{{ validationErrors.drive_speed }}</p>
          </div>
        </div>
        <!-- Fourth Row -->
        <div class="grid grid-cols-2 gap-6">
          <div>
            <label for="connection_type" class="block text-sm font-medium text-gray-700">Connection Type</label>
            <select v-model="formData.connection_type" id="connection_type" class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
              <option value="wifi">WiFi</option>
              <option value="lorawan">LoRaWAN</option>
              <option value="local">Local</option>
              <option value="sim">SIM</option>
            </select>
          </div>
          <div>
              <label for="blockId" class="block text-sm font-medium text-gray-700">Block</label>
              <select v-model="formData.blockId" id="blockId" class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
                <option disabled value="">Select Block</option>
                <option v-for="block in blocks" :key="block.id" :value="block.id">
                  {{ block.name }}
                </option>
              </select>
              <p v-if="validationErrors.blockId" class="text-red-600 text-sm mt-1">{{ validationErrors.blockId }}</p>
            </div>
        </div>
        <div class="my-4 flex gap-3 items-center">
        <p class="block text-sm font-medium text-gray-700">Is Active</p>
        <label
          for="toogleTwo"
          class="flex items-center cursor-pointer select-none text-dark dark:text-white"
          >
          <div class="relative">
              <input
                id="toogleTwo"
                type="checkbox"
                class="peer sr-only"
                v-model="formData.is_active"
                />
              <div
                class="h-5 rounded-full shadow-inner bg-gray-3 dark:bg-dark-2 w-14"
                ></div>
              <div
                class="absolute left-0 transition bg-gray-100 rounded-full dot shadow-switch-1 dark:bg-dark-4 -top-1 h-7 w-7 peer-checked:translate-x-full peer-checked:bg-green-600"
                ></div>
          </div>
        </label>
      </div>

        <button type="submit" :class="isUpdating? 'bg-gray-300 cursor-not-allowed opacity-50' : ''" class="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2 px-4 rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
            <div v-if="isUpdating" class="animate-spin inline-block h-6 w-6 border-[3px] border-current border-t-transparent text-white rounded-full dark:text-white" role="status" aria-label="loading">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="h-6 w-6">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
            </div>
            <span>Edit Robot</span>
        </button>
      </form>
    </div>
    <div v-else-if="profile && profile.access_level > 2" class="text-center text-red-600">
      <p>You are not authorized to update a robot.</p>
    </div>
    </div>
  </FixedModal>
</template>
