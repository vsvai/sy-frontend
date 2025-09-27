<script setup lang="ts">
import { Ref, ref } from 'vue';
import FixedModal from './FixedModal.vue';
import { updateOrganization, addOrganization } from '~/service/api';
import { useMutation } from '@tanstack/vue-query';
import useNotifyStore from "~/stores/notifyStore";
import { AxiosError } from 'axios';
const { setSuccess, setError } = useNotifyStore();
const emit = defineEmits(['refetchOrg']);

const { organization, onClose } = defineProps<{
  organization: { id: string; name: string; is_active: boolean; panelCount: number; plantCapacity: number; plantCapacityUnit: string; address: string; x: string; y: string; teamSize: number; } | null;
  onClose: Function;
}>();

interface ErrorResponseData {
error: string;
}
type OrgMutationError = AxiosError<ErrorResponseData>;

// Form data
const form = ref({
  id: '',
  name: '',
  is_active: true,
  panelCount: 0,
  plantCapacity: 0,
  plantCapacityUnit: '',
  address: '',
  x: "0",
  y: "0",
  teamSize: 0,
});

// Watch for changes in the organization prop and populate the form
watch(() => organization, (newOrg) => {
  form.value = {
    id: newOrg?.id || '',
    name: newOrg?.name || '',
    is_active: newOrg?.is_active || false,
    panelCount: newOrg?.panelCount || 0,
    plantCapacity: newOrg?.plantCapacity || 0,
    plantCapacityUnit: newOrg?.plantCapacityUnit || '',
    address: newOrg?.address || '',
    x: newOrg?.x || "0",
    y: newOrg?.y || "0",
    teamSize: newOrg?.teamSize || 0,
  };
  // clearValidationErrors();
}, { immediate: true });

const showExistError = ref(false);
const existNameError = ref('Name is already exists');

// addOrganization mutation
const { mutate: addOrg, isLoading: isAdding } = useMutation(addOrganization, {
  onSuccess: (data) => {
    // console.log('Organization added successfully:', data);
    setSuccess("Organnization added successfully!");
    closeModal();
    clearValidationErrors();
    emit('refetchOrg');
  },
  onError: (err: OrgMutationError) => {
    // console.error('Error adding organization:', err);
    if(err.response?.data.error === "Organization with the same name already exists"){
      setError(err.response?.data.error);
      showExistError.value = true;
    }else{
      showExistError.value = false;
      closeModal();
      setError(err.response?.data.error ?? 'Error occured in adding organization');
    }
  },
});

// Mutation
const { mutate, isLoading: isUpdating } = useMutation(updateOrganization, {
  onSuccess: (data) => {
    // console.log('Organization updated successfully:', data);
    setSuccess("Organization updated successfully!");
    closeModal();
    emit('refetchOrg');
  },
  onError: (err: OrgMutationError) => {
    // console.error('Error updating organization:', err);
    if(err.response?.data.error === "Organization with the same name already exists"){
      setError(err.response?.data.error);
      showExistError.value = true;
    }else{
      showExistError.value = false;
      closeModal();
      setError(err.response?.data.error ?? 'Error occured in updating organization');
    }
  },
});

// Validation errors
const validationErrors = ref({
  name: '',
  panelCount: '',
  plantCapacity: '',
  plantCapacityUnit: '',
  address: '',
  teamSize: '',
});

// Validation function
const validateForm = () => {
  let isValid = true;

  // Name validation
  if (!form.value.name.trim()) {
    validationErrors.value.name = 'Organization name is required';
    isValid = false;
  } else {
    validationErrors.value.name = '';
  }

  // Panel count validation
  if (form.value.panelCount <= 0) {
    validationErrors.value.panelCount = 'Panel count must be greater than zero';
    isValid = false;
  } else {
    validationErrors.value.panelCount = '';
  }

  // Plant capacity validation
  if (form.value.plantCapacity <= 0) {
    validationErrors.value.plantCapacity = 'Plant capacity must be greater than zero';
    isValid = false;
  } else {
    validationErrors.value.plantCapacity = '';
  }

  // Plant capacity unit validation
  if (!form.value.plantCapacityUnit.trim()) {
    validationErrors.value.plantCapacityUnit = 'Plant capacity unit is required';
    isValid = false;
  } else {
    validationErrors.value.plantCapacityUnit = '';
  }

  // Address validation
  if (!form.value.address.trim()) {
    validationErrors.value.address = 'Address is required';
    isValid = false;
  } else {
    validationErrors.value.address = '';
  }

  // Team size validation
  if (form.value.teamSize < 0) {
    validationErrors.value.teamSize = 'Team size cannot be negative';
    isValid = false;
  } else {
    validationErrors.value.teamSize = '';
  }

  return isValid;
};

// Clear validation errors
const clearValidationErrors = () => {
  for (const key in validationErrors.value) {
    if (validationErrors.value.hasOwnProperty(key)) {
      validationErrors.value[key] = '';
    }
  }
};


// Handle form submission
const submitForm = () => {
  if(validateForm()){
    if (form.value.id) {
      mutate(form.value);
    } else {
      console.error('Organization ID is missing');
      addOrg(form.value);
    }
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

const mapLoading = ref(true);

const onMapLoad = () => {
  mapLoading.value = false;
}


</script>
<script lang="ts">
export default {
  name: "Org",
  inheritAttrs: false,
  customOptions: {},
};
</script>
<template>
  <FixedModal :issubmitted="isSubmitted" :heading="form.id.length ? 'Edit Organization' : 'Add Organization'" button="" @open="isOpen">
    <div class="bg-white p-2 rounded-lg md:w-2xl w-11/12 mx-auto overflow-y-auto">
      <form @submit.prevent="submitForm">
        <div class="grid gap-2 grid-cols-1 md:grid-cols-2">
          <div class="">
            <label for="orgName" class="block text-sm font-medium text-gray-700">Organization Name</label>
            <input v-model="form.name" type="text" id="orgName"
              class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
              <p v-if="validationErrors.name" class="text-red-500 text-sm mt-1">{{ validationErrors.name }}</p>
              <p v-if="showExistError" class="text-red-500 text-sm mt-1">{{ existNameError }}</p>
          </div>
          <div class="">
            <label for="orgPanelCount" class="block text
          -sm font-medium text-gray-700">Panel Count</label>
            <input v-model="form.panelCount" type="number" id="orgPanelCount"
              class=" block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
              <p v-if="validationErrors.panelCount" class="text-red-500 text-sm mt-1">{{ validationErrors.panelCount }}</p>
          </div>
          <div class="">
            <label for="orgPlantCapacity" class="block text-sm font-medium text-gray-700">Plant Capacity</label>
            <input v-model="form.plantCapacity" type="number" id="orgPlantCapacity"
              class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
              <p v-if="validationErrors.plantCapacity" class="text-red-500 text-sm mt-1">{{ validationErrors.plantCapacity }}</p>
          </div>

          <div class="">
            <label for="orgPlantCapacityUnit" class="block text-sm font-medium text-gray-700">Plant Capacity
              Unit</label>
            <input v-model="form.plantCapacityUnit" type="text" id="orgPlantCapacityUnit"
              class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
              <p v-if="validationErrors.plantCapacityUnit" class="text-red-500 text-sm mt-1">{{ validationErrors.plantCapacityUnit }}</p>
          </div>
          <div class="">
            <label for="orgX" class="block text-sm font-medium text-gray-700">X</label>
            <input v-model="form.x" type="string" id="orgX"
              class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
              
          </div>

          <div class="">
            <label for="orgY" class="block text-sm font-medium text-gray-700">Y</label>
            <input v-model="form.y" type="string" id="orgY"
              class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
          </div>
          <!-- <div v-if="mapLoading" class="col-span-1 md:col-span-2 flex justify-center w-full">
            <div class="animate-spin inline-block mt-10 h-6 w-6 text-indigo-600 rounded-full" role="status" aria-label="loading">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" style="fill: rgba(0, 0, 0, 1);"><path d="M12 22c5.421 0 10-4.579 10-10h-2c0 4.337-3.663 8-8 8s-8-3.663-8-8c0-4.336 3.663-8 8-8V2C6.579 2 2 6.58 2 12c0 5.421 4.579 10 10 10z"></path></svg>
            </div>
          </div> -->
          <iframe class="col-span-1 md:col-span-2 w-full"
            :src="'https://maps.google.com/maps?q=' + form.x + ',' + form.y + '&t=&z=15&ie=UTF8&iwloc=&output=embed'" @load="onMapLoad" />
          <div class=" w-full ">
            <label for="orgAddress" class="block text-sm font-medium text-gray-700">Address</label>
            <input v-model="form.address" type="text" id="orgAddress"
              class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
              <p v-if="validationErrors.address" class="text-red-500 text-sm mt-1">{{ validationErrors.address }}</p>
          </div>
          <div class="">
            <label for="orgTeamSize" class="block text-sm font-medium text-gray-700">Team Size</label>

            <input v-model="form.teamSize" type="number" id="orgTeamSize"
              class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
              <p v-if="validationErrors.teamSize" class="text-red-500 text-sm mt-1">{{ validationErrors.teamSize }}</p>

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
                v-model="form.is_active"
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

        </div>
        <button type="submit" :disabled="isUpdating || isAdding" :class="isUpdating || isAdding? 'bg-gray-300 cursor-not-allowed opacity-50' : ''" class="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2 px-4 rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
            <div v-if="isUpdating || isAdding" class="animate-spin inline-block h-6 w-6 border-[3px] border-current border-t-transparent text-white rounded-full dark:text-white" role="status" aria-label="loading">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="h-6 w-6">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
            </div>
            <span>Save Changes</span>
        </button>
        <button @click="closeModal"
          class="mt-2 w-full block text-center text-gray-500 bg-gray-200 py-2 px-4 rounded-md">Cancel</button>
      </form>


    </div>

  </FixedModal>
</template>
