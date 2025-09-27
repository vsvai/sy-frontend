<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query';
import { ref } from 'vue';
import { fetchAllUser } from '~/service/api';

const showEditModal = ref(false);
const selectedUserId = ref<string | null>(null);
const selectedOrgs = ref<string[]>([]);

// Fetch all users
const { data: users, isLoading: usersLoading, refetch: refetchUsers } = useQuery({
  queryKey: ["users"],
  queryFn: fetchAllUser,
  refetchOnWindowFocus: true,
  staleTime: Infinity,
});


const openEditModal = (userId) => {
  selectedUserId.value = users.value.find((user) => user.id === userId.id).id;
  showEditModal.value = !showEditModal.value;
};

const closeEditModal = () => {
  showEditModal.value = false;
  selectedUserId.value = '';
  selectedOrgs.value = [];
};

refetchUsers();

</script>
<script lang="ts">
export default {
  name: "AllUser",
  inheritAttrs: false,
  customOptions: {},
};
</script>
<template>
  <div>
      <div class="py-2">
        <TheTable v-if="users" :data="users" :columns="[
          'name',
          'email',
          'is_active',
          'gender',

        ]" :actions="['assign']" :on-action="[
          () => {
            // print('view');
          },
        ]" :loading="usersLoading" :blocks="[]" @selected="" @clicked="(userId) => openEditModal(userId)" />
      </div>
      <UserEdit v-if="showEditModal" :userId="selectedUserId" @close="closeEditModal"/>
      <div v-if="!users" class="h-70vh w-full flex items-center justify-center">
          <svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"
            class="w-36 h-36 text-gray-300 dark:text-gray-600">
            <path stroke-linecap="round" stroke-linejoin="round"
              d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H6.911a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661z" />
          </svg>
      </div>

  </div>
</template>
