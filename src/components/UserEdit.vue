<script setup lang="ts">
import { ref, computed } from 'vue';
import FixedModal from './FixedModal.vue';
import { useMutation, useQuery } from '@tanstack/vue-query';
import { fetchAllUser, removeOrganization } from '~/service/api';
import WarningDialog from './WarningDialog.vue';
import useNotifyStore from "~/stores/notifyStore";
const { setSuccess, setError } = useNotifyStore();

const { userId, onClose } = defineProps<{
  userId: string;
  onClose: Function;
}>();

const { data: users, isLoading: usersLoading, refetch: refetchUser } = useQuery({
  queryKey: ["users"],
  queryFn: fetchAllUser,
  refetchOnWindowFocus: true,
  staleTime: Infinity,
});
// console.log(userId);

// Find the user based on userId prop
const user = computed(() => {
  return users.value?.find((u) => u.id === userId);
});


console.log(user.value);

const orgToRemove = ref<string | null>(null);

// Close modal
const closeModal = () => {
  onClose();
};

const isSubmitted = ref(false);

const isOpen = () => {
  isSubmitted.value = true;
};


const { mutate: removeOrg, isLoading: removingOrg } = useMutation(removeOrganization, {
  onSuccess: (data) => {
    console.log("successfully organization removed", data);
    setSuccess("Organization removed successfully!");
    refetchUser();
    closeModal();
  },
  onError: (err: any) => {
    console.error('Error in removing organization:', err);
    setError("Error in removing organization \nTry again later!");
  },
});

const removeOrganizationFn = (orgId: string) => {
  console.log("Removing organziation with id: ", orgId);
  
  removeOrg({
    userId,
    orgId,
  });
};


// Function to handle the warning dialog open
const openWarningDialog = (orgId: string) => {
  orgToRemove.value = orgId; // Set the organization ID to be removed
};
</script>
<template>
  <FixedModal :issubmitted="isSubmitted" heading="Edit User" button="" @open="isOpen">
    <div class="p-2 bg-white rounded-lg mx-auto">
      <div v-if="user" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Name</label>
          <input type="text" v-model="user.name"
            class="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed" readonly />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Email</label>
          <input type="email" v-model="user.email"
            class="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed" readonly />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Organizations</label>
          <ul class="mt-2 space-y-2">
            <li v-for="org in user?.organization" :key="org.id"
              class="flex items-center justify-between p-2 border border-gray-300 rounded-md bg-gray-50">
              <span class="text-gray-800" @click="() => console.log(org.id)">{{ org.name }}</span>
              <WarningDialog
          heading="Remove"
          body="Are you sure you want to
                remove?"
                id="removeOrg"
          @accept="() => orgToRemove && removeOrganizationFn(orgToRemove)"
          :disable="false"
        >
              <button class="ml-4 text-red-500 hover:text-red-700 focus:outline-none relative group"
              @click="openWarningDialog(org.id)">
                <!-- <span v-if="removingOrg" class="animate-spin inline-block h-6 w-6 border-[3px] border-current border-t-transparent text-black rounded-full dark:text-white" role="status" aria-label="loading">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="h-6 w-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                  </svg>
                </span> -->
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                    stroke="currentColor" class="w-6 h-6">
                    <path stroke-linecap="round" stroke-linejoin="round"
                      d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                  </svg>
                  <p
                    class="absolute top-0 right-[30px] text-red-700 transition-all duration-200 opacity-0 group-hover:opacity-100">
                    Remove</p>
                </button>
              </WarningDialog>
            </li>
          </ul>
        </div>
      </div>
      <p v-else class="text-gray-500">Loading user data...</p>
    </div>
  </FixedModal>
</template>
