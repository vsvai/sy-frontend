<script setup lang="ts">
import { Ref, ref } from 'vue';
import FixedModal from './FixedModal.vue';
import { useMutation, useQuery, QueryClient } from '@tanstack/vue-query';
import { addUser, assignUserToOrganization, fetchOrganizations } from '~/service/api';
import useNotifyStore from "~/stores/notifyStore";
import { AxiosError } from 'axios';

const { setSuccess, setError } = useNotifyStore();
const queryClient = new QueryClient();
const { onClose } = defineProps<{
  onClose: Function;
}>();

const emits = defineEmits(['close']);
interface ErrorResponseData {
  error: string;
}
type UserMutationError = AxiosError<ErrorResponseData>;
const showExistError = ref(false);
const existNameError = ref('Email is already exists');

// State variables
const userName = ref('');
const userEmail = ref('');
const userAccessLevel = ref<number | null>(null);
const isActive = ref(true);
const userAuthId = ref('');
const selectedOrg = ref('');

// Validation error state
const errors = ref({
  userName: '',
  userEmail: '',
  userAccessLevel: '',
  userAuthId: '',
  selectedOrg: '',
});

// Fetch organizations data
const { data: orgs } = useQuery({
  queryKey: ["organizations"],
  queryFn: fetchOrganizations,
  refetchOnWindowFocus: true,
  staleTime: Infinity,
});

// Vue Query's useMutation to handle the POST request
const { mutate: createUser, isLoading } = useMutation(addUser, {
  onSuccess: (data) => {
    handleUserCreated(data.id);
    setSuccess("User created successfully!");
    queryClient.invalidateQueries(['users']);
    queryClient.refetchQueries(['users']);
    closeModal();
    emits('close');
    showExistError.value = false;
  },
  onError: (err: UserMutationError) => {
    setError("Error adding user");
    if (err.response?.data.error === "Email already in use by another user") {
      setError(err.response?.data.error);
      showExistError.value = true;
    } else {
      closeModal();
      setError(err.response?.data.error ?? 'Error occured in adding user');
      showExistError.value = false;
    }
  },
});

// Handle assigning user to organization
const { mutate: assignUserToOrganizationMutation } = useMutation(assignUserToOrganization, {
  onSuccess: () => {
    closeModal();
  },
  onError: (err: any) => {
    setError("Error assigning user to organization");
  },
});

// Handle user creation success
const handleUserCreated = (userId: string) => {
  assignUserToOrganizationMutation({ userId, orgId: selectedOrg.value });
};

// Validation function
const validateForm = (): boolean => {
  errors.value = {
    userName: '',
    userEmail: '',
    userAccessLevel: '',
    userAuthId: '',
    selectedOrg: '',
  };

  let isValid = true;

  if (!userName.value.trim()) {
    errors.value.userName = 'User Name is required';
    isValid = false;
  }
  if (!userEmail.value.trim() || !/\S+@\S+\.\S+/.test(userEmail.value)) {
    errors.value.userEmail = 'Valid User Email is required';
    isValid = false;
  }
  if (!userAuthId.value.trim()) {
    errors.value.userAuthId = 'User Auth Id is required';
    isValid = false;
  }
  if (userAccessLevel.value === null || userAccessLevel.value < 1 || userAccessLevel.value > 3) {
    errors.value.userAccessLevel = 'Access Level must be between 1 and 3';
    isValid = false;
  }
  if (!selectedOrg.value) {
    errors.value.selectedOrg = 'Assign Organization is required';
    isValid = false;
  }

  return isValid;
};

// Submit handler
const handleSubmit = () => {
  if (validateForm()) {
    const user = {
      name: userName.value,
      email: userEmail.value,
      access_level: userAccessLevel.value,
      is_active: isActive.value,
      authId: userAuthId.value,
    };
    createUser(user);
  } else {
    console.log('Validation failed');
  }
};

// Close modal
const closeModal = () => {
  emits['close']();
  onClose();
};

const isSubmitted: Ref<Boolean> = ref(false);

const isOpen = () => {
  isSubmitted.value = true;
};
</script>

<template>
  <FixedModal :issubmitted="isSubmitted" heading="Add User" button="" @open="isOpen">
    <div class="mx-auto p-3 bg-white rounded-lg">
      <form @submit.prevent="handleSubmit">
        <div class="grid grid-cols-2 gap-4 pb-6">
          <div class="">
            <label for="userName" class="block text-sm font-medium text-gray-700">User Name</label>
            <input v-model="userName" type="text" id="userName"
              class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
            <p v-if="errors.userName" class="text-red-600 text-sm">{{ errors.userName }}</p>

          </div>
          <div class="">
            <label for="userEmail" class="block text-sm font-medium text-gray-700">User Email</label>
            <input v-model="userEmail" type="email" id="userEmail"
              class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
            <p v-if="errors.userEmail" class="text-red-600 text-sm">{{ errors.userEmail }}</p>
            <p v-if="showExistError" class="text-red-600 text-sm">{{ existNameError }}</p>
          </div>
          <div class="">
            <label for="userAuthId" class="block text-sm font-medium text-gray-700">User Auth Id</label>
            <input v-model="userAuthId" type="text" id="userAuthId"
              class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
            <p v-if="errors.userAuthId" class="text-red-600 text-sm">{{ errors.userAuthId }}</p>
          </div>
          <div class="">
            <label for="userAccessLevel" class="block text-sm font-medium text-gray-700">Access Level</label>
            <input v-model="userAccessLevel" type="number" id="userAccessLevel" max="3" min="1"
              class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
            <p v-if="errors.userAccessLevel" class="text-red-600 text-sm">{{ errors.userAccessLevel }}</p>
          </div>
          <div class="">
            <label for="orgId" class="block text-sm font-medium text-gray-700">Assign Organization</label>
            <select v-model="selectedOrg" id="orgId"
              class="mt-1 block w-full border border-black rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
              <option value="" disabled>Select an organization</option>
              <option v-for="org in orgs" :key="org.id" :value="org.id">
                {{ org.name }}
              </option>
            </select>
            <p v-if="errors.selectedOrg" class="text-red-600 text-sm">{{ errors.selectedOrg }}</p>
          </div>
          <div class="">
            <p class="block text-sm font-medium text-gray-700 mb-3">Is Active</p>
            <label for="toogleTwo" class="flex items-center cursor-pointer select-none text-dark dark:text-white">
              <div class="relative">
                <input id="toogleTwo" type="checkbox" class="peer sr-only" v-model="isActive" />
                <div class="h-5 rounded-full shadow-inner bg-gray-3 dark:bg-dark-2 w-14"></div>
                <div
                  class="absolute left-0 transition bg-gray-100 rounded-full dot shadow-switch-1 dark:bg-dark-4 -top-1 h-7 w-7 peer-checked:translate-x-full peer-checked:bg-green-600">
                </div>
              </div>
            </label>
          </div>
        </div>
        <button type="submit" :disabled="isLoading"
          :class="isLoading ? 'bg-gray-300 cursor-not-allowed opacity-50' : ''"
          class="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2 px-4 rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
          <div v-if="isLoading"
            class="animate-spin inline-block h-6 w-6 border-[3px] border-current border-t-transparent text-white rounded-full dark:text-white"
            role="status" aria-label="loading">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
              stroke="currentColor" class="h-6 w-6">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
          </div>
          <span>Add User</span>
        </button>
      </form>
    </div>
  </FixedModal>
</template>
