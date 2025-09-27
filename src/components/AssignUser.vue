<script setup lang="ts">
import { Ref, ref } from 'vue';
import FixedModal from './FixedModal.vue'
import { useMutation, useQuery } from '@tanstack/vue-query';
import { assignMultipleOrgs, fetchAllUser, fetchOrganizations, fetchProfile } from '~/service/api';
import { storeToRefs } from 'pinia';
import useNotifyStore from "~/stores/notifyStore";
const { setSuccess, setError } = useNotifyStore();

const { onClose } = defineProps<{
  onClose: Function;
}>();

const emits = defineEmits(['close']);

const isSubmitted: Ref<Boolean> = ref(false);
const searchEmail = ref('');  // Search input for filtering users
const selectedUserId = ref<string | null>(null);
const selectedUser = ref();
const selectedOrgIds = ref<Array<string>>([]);
const { selectedOrganization } = storeToRefs(useAuthStore());
const showError = ref<string | null>(null);

// Fetch all organizations
const { data: organizations, isLoading: orgsLoading } = useQuery({
  queryKey: ["organizations"],
  queryFn: fetchOrganizations,
  refetchOnWindowFocus: true,
  staleTime: Infinity,
});

const { data: user } = useQuery({
  queryKey: ["user"],
  queryFn: fetchProfile,
  refetchOnWindowFocus: true,
  staleTime: Infinity,
});

const { data: users, isLoading: usersLoading, refetch: refetchUser } = useQuery({
  queryKey: ["users"],
  queryFn: fetchAllUser,
  refetchOnWindowFocus: true,
  staleTime: Infinity,
});
console.log(users);

// Computed property to filter users by email
const filteredUsers = computed(() => {
  if (!searchEmail.value) return users?.value || [];
  return users?.value.filter(user =>
    user.email.toLowerCase().includes(searchEmail.value.toLowerCase())
  ) || [];
});

// const { data: Orgusers } = useQuery({
//   queryKey: ["users", selectedOrganization.value],
//   queryFn: () => fetchOrgUsers(selectedOrganization.value ?? ''),
//   refetchOnWindowFocus: true,
//   enabled: !!selectedOrganization.value,
//   staleTime: Infinity,
// });
// Filter users who belong to the selected organization
const Orgusers = computed(() => {
  if (!selectedOrganization.value) return [];
  return users?.value.filter(user =>
    user.organization?.some(org => org.id === selectedOrganization.value)
  ) || [];
});

// Computed property to filter users by email
const filteredOrgUsers = computed(() => {
  if (!searchEmail.value) return users?.value || [];
  return Orgusers?.value.filter(user =>
    user.email.toLowerCase().includes(searchEmail.value.toLowerCase())
  ) || [];
});


const { mutate: assignMultipleOrganizations, isLoading: isAssigning } = useMutation(assignMultipleOrgs, {
  onSuccess: (data) => {
    console.log("successfully user assigend to multiple orgs", data);
    setSuccess("User successfully assigned to organizations!");
    refetchUser();
    closeModal();
  },
  onError: (err: any) => {
    console.error('Error assigning organization:', err);
    closeModal();
    setError("Error assigning organization");
  },
});

// Submit the selected organizations
const submitAssignment = () => {
  if (selectedOrgIds.value.length === 0) {
    showError.value = "Please select at least one organization.";
    return;
  }

  if (selectedUserId.value) {
    assignMultipleOrganizations({
      userId: selectedUserId.value,
      orgIds: selectedOrgIds.value,
    });
  }
};

const selectUser = (userId: string) => {
  selectedUserId.value = userId;
  selectedUser.value = users.value.find(user => user.id === userId) || null;
  if (selectedUser.value && selectedUser.value.organization) {
    selectedOrgIds.value = selectedUser.value.organization.map((org: { id: string }) => org.id);
  } else {
    selectedOrgIds.value = [];
  }

};

// Close modal
const closeModal = () => {
  //   emits['close']();
  onClose();
};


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
  <FixedModal :issubmitted="isSubmitted" heading="Assign User" button="" @open="isOpen">
    <div class="mx-auto p-4 bg-white rounded-lg overflow-y-auto">
      <!-- Search Input -->
      <input type="text" v-model="searchEmail" placeholder="Search by email"
        class="w-full px-4 py-2 mb-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
      <!-- Filtered User List -->
      <div v-if="user?.access_level === 1">
        <div v-if="filteredUsers.length && !selectedUserId" class="space-y-2">
          <p class="mx-2">All Users</p>
          <ul class="space-y-2">
            <li v-for="user in filteredUsers" :key="user.authId"
              class="flex justify-between p-3 border rounded-lg cursor-pointer hover:bg-gray-100"
              @click="selectUser(user.id)">
              <span>{{ user.email }}</span>
              <span class="text-gray-500">{{ user.name }}</span>
            </li>
          </ul>
        </div>
      </div>
      <div v-if="user?.access_level === 2">
        <div v-if="filteredOrgUsers.length && !selectedUserId" class="space-y-2">
          <p class="mx-2">All Users</p>
          <ul class="space-y-2">
            <li v-for="user in filteredOrgUsers" :key="user.authId"
              class="flex justify-between p-3 border rounded-lg cursor-pointer hover:bg-gray-100"
              @click="selectUser(user.id)">
              <span>{{ user.email }}</span>
              <span class="text-gray-500">{{ user.name }}</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- No Users Found -->
      <div v-if="!filteredUsers.length && selectedUserId" class="mt-4 text-center text-gray-500">
        No users found
      </div>

      <!-- Organization Checkboxes -->
      <div v-if="selectedUserId && selectedUser" class="mt-6">
        <div class="mb-4">
          <p class="text-gray-800">Organizations {{ selectedUser.name }} belongs to:</p>
          <ul v-if="selectedUser.organization?.length" class="list-disc list-inside">
            <li class="ml-6" v-for="org in selectedUser.organization" :key="org.id">{{ org.name }}</li>
          </ul>
          <p v-else class="text-gray-500">No organizations assigned</p>
        </div>
        <p class="mb-2">Assign Organizations:</p>
        <div v-if="organizations?.length">
          <div v-for="org in organizations" :key="org.id" class="flex items-center mb-2">
            <input type="checkbox" :id="org.id" :value="org.id" v-model="selectedOrgIds" class="mr-2" />
            <label :for="org.id">{{ org.name }}</label>
          </div>
        </div>
        <div v-else class="mt-4 text-center text-gray-500">
          No organizations found
        </div>
        <div v-if="showError" class="mt-4 text-red-500 text-center">
          {{ showError }}
        </div>
      </div>

      <!-- Submit Button -->
      <div v-if="selectedUserId" class="mt-6">
        <button type="submit" @click="submitAssignment" :disabled="isAssigning"
          :class="isAssigning ? 'bg-gray-300 cursor-not-allowed opacity-50' : ''"
          class="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2 px-4 rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
          <div v-if="isAssigning"
            class="animate-spin inline-block h-6 w-6 border-[3px] border-current border-t-transparent text-white rounded-full dark:text-white"
            role="status" aria-label="loading">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
              stroke="currentColor" class="h-6 w-6">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
          </div>
          <span>Assign user to organization</span>
        </button>

      </div>
    </div>
  </FixedModal>
</template>
