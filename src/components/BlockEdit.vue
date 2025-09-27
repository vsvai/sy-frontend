<script setup lang="ts">
import type { Ref } from "vue";
import { useMutation, useQuery } from "@tanstack/vue-query";
import { fetchBlock, fetchOrganizations, fetchProfile, updateBlock } from "~/service/api";
import FixedModal from "./FixedModal.vue";
import useNotifyStore from "~/stores/notifyStore";
import { AxiosError } from "axios";
const { setSuccess, setError } = useNotifyStore();
const emit = defineEmits(['refetchBlocks']);
const { blockId, onClose } = defineProps<{
    blockId: string;
    onClose: Function;
}>();

const isSubmitted: Ref<Boolean> = ref(false);
interface ErrorResponseData {
error: string;
}
type BlockMutationError = AxiosError<ErrorResponseData>;

// Fetch user data
const { data: profile, isLoading } = useQuery({
  queryKey: ["profile"],
  queryFn: fetchProfile,
  refetchOnWindowFocus: false,
  staleTime: Infinity,
});

const { data: block  } = useQuery({
  queryKey: ["block", blockId],
  queryFn: () => fetchBlock(blockId ?? ''),
  refetchOnWindowFocus: true,
  staleTime: Infinity,
});

console.log(block);

const formData = ref({
  id: '',
  name: '',
  address: '',
  is_active: true,
  organizationId: '',
});

// Watch for changes in robot data and update formData
watch(block, (newBlock) => {
  console.log(newBlock);
  
  if (newBlock) {
    formData.value = {
      id: blockId || '',
      name: newBlock.name || '',
      address: newBlock.address || '',
      is_active: newBlock.is_active || false,
      organizationId: newBlock.organizationId || '',
    };
  }
}, { immediate: true });

// addBlock mutation
const { mutate: blockEdit, isLoading: isUpdating } = useMutation(updateBlock, {
  onSuccess: (data) => {
    console.log('Block updated successfully:', data);
    setSuccess("Block updated successfully!");
    closeModal();
    emit('refetchBlocks');
    showExistError.value = false;
  },
  onError: (err: BlockMutationError) => {
    console.log(err);
    
    // console.error('Error updating Block:', err);
    if(err.response?.data.error === "Block with the same name already exists in the organization"){
      setError(err.response?.data.error);
      showExistError.value = true;
    }else{
      showExistError.value = false;
      closeModal();
      setError(err.response?.data.error ?? 'Error occured in updating block');
    }
  },
});

const { data: organizations } = useQuery({
  queryKey: ["organizations"],
  queryFn: fetchOrganizations,
  refetchOnWindowFocus: true,
  staleTime: Infinity,
});

// Close modal
const closeModal = () => {
  onClose();
  // emit('close');
};

const showExistError = ref(false);
const existNameError = ref('Name is already exists');

const isOpen = () => {
  isSubmitted.value = true;
};

const validationErrors = reactive({
  name: '',
  address: '',
  organizationId: '',
});

const validateForm = () => {
  let valid = true;
  // Reset validation errors
  validationErrors.name = '';
  validationErrors.address = '';
  validationErrors.organizationId = '';

  if (!block.value.name.trim()) {
    validationErrors.name = 'Block name is required';
    valid = false;
  }
  if (!block.value.address.trim()) {
    validationErrors.address = 'Address is required';
    valid = false;
  }
  if (!block.value.organizationId.trim()) {
    validationErrors.organizationId = 'Organization is required';
    valid = false;
  }

  return valid;
};

const handleSubmit = () => {
  if(validateForm()){
    if (formData.value.id) {
      blockEdit(formData.value);
    } else {
      setError("Block ID is missing, unable to update block");
    }
  }
};

// function isRequired(value) {
//   if (value && value.trim()) {
//     return true;
//   }
//   return "This is required";
// }
</script>

<script lang="ts">
export default {
  name: "BlockForm",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <FixedModal
    :issubmitted="isSubmitted"
    heading="Edit Block"
    button=""
    @open="isOpen"
  >
  <div class="bg-white p-3 rounded-lg w-2xl ">
    <div v-if="!isLoading && profile?.access_level < 3">
        <form @submit.prevent="handleSubmit">
      <!-- Block Name -->
      <div class="mb-4">
        <label for="name" class="block text-sm font-medium text-gray-700">Block Name</label>
        <input
          v-model="formData.name"
          type="text"
          id="name"
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        />
        <p v-if="validationErrors.name" class="text-red-600 text-sm mt-1">{{ validationErrors.name }}</p>
        <p v-if="showExistError" class="text-red-600 text-sm mt-1">{{ existNameError }}</p>
      </div>

      <!-- Address -->
      <div class="mb-4">
        <label for="address" class="block text-sm font-medium text-gray-700">Address</label>
        <input
          v-model="formData.address"
          type="text"
          id="address"
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        />
        <p v-if="validationErrors.address" class="text-red-600 text-sm mt-1">{{ validationErrors.address }}</p>
      </div>

      <!-- Organization -->
      <div class="mb-4">
        <label for="organizationId" class="block text-sm font-medium text-gray-700">Organization</label>
        <select
          v-model="formData.organizationId"
          id="organizationId"
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        >
          <option v-for="org in organizations" :key="org.id" :value="org.id">{{ org.name }}</option>
        </select>
        <p v-if="validationErrors.organizationId" class="text-red-600 text-sm mt-1">{{ validationErrors.organizationId }}</p>
      </div>
      
      <!-- Is Active -->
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

      <!-- Submit Button -->
      <div class="mt-6">
        <button type="submit" :disabled="isUpdating" :class="isUpdating? 'bg-gray-300 cursor-not-allowed opacity-50' : ''" class="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2 px-4 rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
            <div v-if="isUpdating" class="animate-spin inline-block h-6 w-6 border-[3px] border-current border-t-transparent text-white rounded-full dark:text-white" role="status" aria-label="loading">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="h-6 w-6">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
            </div>
            <span>Edit Block</span>
        </button>
        <!-- <button type="button" @click="closeModal"
          class="mt-2 w-full block text-center text-gray-500 bg-gray-200 py-2 px-4 rounded-md">Cancel</button> -->
      </div>
    </form>
    </div>
    <div v-else-if="profile && profile.access_level > 2" class="text-center text-red-600">
      <p>You are not authorized to update a block.</p>
    </div>
    </div>
  
  </FixedModal>
</template>
