<script setup lang="ts">
import { ref, watch } from 'vue';
import FixedModal from './FixedModal.vue';
import { useQuery, useMutation } from '@tanstack/vue-query';
import { fetchProfile, updateMyProfile } from '~/service/api';
import Compressor from 'compressorjs';
import useNotifyStore from "~/stores/notifyStore";
const { setSuccess, setError } = useNotifyStore();

const { onClose } = defineProps<{
  onClose: Function;
}>();

const isEditing = ref(false); // Reactive state to manage edit mode
const showModal = ref(false); // State for showing the image in large view

const user = ref({
  name: '',
  photo: '',
  email: '',
  gender: '',
  DOB: '',
  phoneNumber: '',
  access_level: 1,
  is_active: null,
});

// const preview = ref(); // For image preview

// const handleFileChange = (event) => {
//   const file = event.target.files[0];
//   if (file) {
//     user.value.photo = file;
//     preview.value = URL.createObjectURL(file);
//   }
// };

const { data: profile, isLoading, refetch: refetchProfile } = useQuery({
  queryKey: ["profile"],
  queryFn: fetchProfile,
  refetchOnWindowFocus: false,
  staleTime: Infinity,
});

watch(profile, (newProfile) => {
  if (newProfile) {
    user.value = {
      name: newProfile.name || 'Unknown User',
      email: newProfile.email || 'No email provided',
      access_level: newProfile.access_level,
      photo: newProfile.photo || '',
      gender: newProfile.gender,
      DOB: new Date(newProfile.DOB).toISOString().split('T')[0],
      phoneNumber: newProfile.phoneNumber,
      is_active: newProfile.is_active,
    };
  }
}, { immediate: true });

const editTrue = () => {
  isEditing.value = true;
};

const editFalse = () => {
  isEditing.value = false;
};

const { mutate: updateProfile, isLoading: isUpdating, isError } = useMutation(updateMyProfile, {
  onSuccess: (data) => {
    // console.log('User updated successfully:', data);
    setSuccess("Profile updated successfully!");
    isEditing.value = false;
    refetchProfile();
    closeModal();
  },
  onError: (err: any) => {
    // console.error('Error updating user:', err);
    closeModal();
    setError(err?.response?.data?.error);
  }
});

const nameError = ref('');
const emailError = ref('');
const genderError = ref('');


const handleSubmit = () => {
  nameError.value = '';
  emailError.value = '';
  genderError.value = '';

  let hasError = false;

  if (!user.value.name) {
    nameError.value = 'Name is required.';
    hasError = true;
  }

  if (!user.value.email) {
    emailError.value = 'Email is required.';
    hasError = true;
  } else if (!/\S+@\S+\.\S+/.test(user.value.email)) {
    emailError.value = 'Email address is invalid.';
    hasError = true;
  }

  if (!user.value.gender) {
    genderError.value = 'Gender is required.';
    hasError = true;
  }

  if (hasError) return;

  const updatedUserData = {
    name: user.value.name,
    gender: user.value.gender,
    email: user.value.email,
    access_level: user.value.access_level,
    photo: user.value.photo,
    phoneNumber: user.value.phoneNumber,
    DOB: new Date(user.value.DOB).toISOString().split('T')[0],
    is_active: user.value.is_active,
  };

  updateProfile(updatedUserData);
};

// Close modal
const closeModal = () => {
  onClose();
};

const isSubmitted = ref(false);

const isOpen = () => {
  isSubmitted.value = true;
};

const convertToBase64 = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) {
    new Compressor(file, {
      quality: 0.6, // adjust the quality as needed
      maxWidth: 800, // adjust the width as needed
      success(compressedResult) {
        const reader = new FileReader();
        reader.readAsDataURL(compressedResult as Blob);
        reader.onload = () => {
          user.value.photo = reader.result as string;
        };
        reader.onerror = (error) => {
          console.log("Error converting to base64", error);
        };
      },
      error(err: any) {
        console.error("Error compressing image", err);
      },
    });
  }
};

const toggleImageModal = () => {
  showModal.value = !showModal.value;
};
</script>



<template>
  <FixedModal :issubmitted="isSubmitted" heading="Your Profile" button="" @open="isOpen">
    <div class="mx-auto p-2 bg-white rounded-lg">
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- Profile picture upload feature -->
        <div
          class="flex items-center justify-between gap-5 bg-gradient-to-r from-green-100 to-zinc-50 p-2 rounded-lg mt-[-10px]">
          <!-- Upload Profile picture -->
          <div class="flex items-center gap-5">
            <label for="profileImage" class="relative cursor-pointer" :class="{ 'cursor-not-allowed': !isEditing }">
              <img v-if="user?.photo" :src="user?.photo" class="w-20 h-20 rounded-full" />
              <div v-if="!user?.photo" class="w-20 h-20 rounded-full bg-orange-800 flex justify-center items-center text-gray-200 p-2">{{ user?.name[0] ?? 'A'}}</div>
              <div v-if="isEditing"
                class="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full opacity-0 hover:opacity-100 transition-opacity duration-300">
                <span v-if="user.photo.length" class="text-white text-sm font-medium">Change</span>
                <span v-if="!user.photo.length" class="text-white text-sm font-medium">Upload</span>
              </div>
            </label>
            <div>
              <h1 class="text-xl text-gray-800 font-light">Hi, <span class="text-black font-semibold">{{ user.name
                  }}</span></h1>
              <button @click="toggleImageModal" type="button"
                class="text-blue-500 hover:underline text-sm mt-2">View</button>
            </div>
            <input accept="image/" type="file" id="profileImage" class="hidden" @change="convertToBase64"
              :disabled="!isEditing" /><br>
          </div>
          <div class="mr-6">
            <button @click="editTrue" type="button" :class="isEditing ? 'hidden' : 'block'"
              class="w-full text-black p-3 rounded-md hover:bg-gray-100 transition-bg duration-200 hover:rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                stroke="currentColor" class="w-6 h-6">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
              </svg>
            </button>
          </div>
        </div>



        <!-- View Profile Photo Modal -->
        <div v-if="showModal"
          class="fixed w-screen h-screen inset-0 bg-black bg-opacity-40 flex items-center justify-center z-999">
          <div class="relative bg-white rounded-lg">
            <button @click="toggleImageModal" class="absolute top-1 right-2 text-white text-2xl hover:text-gray-500">
              &times;
            </button>
            <img :src="user.photo" class="max-w-full max-h-[60vh] rounded-lg" />
          </div>
        </div>

        <div class="flex gap-4">
          <div class="w-full flex flex-col">
            <label for="name" class="mb-1 font-medium text-gray-700">Name</label>
            <input v-model.lazy="user.name" type="text" id="name" :readonly="!isEditing"
              class="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            <p v-if="nameError" class="text-red-600 text-sm">{{ nameError }}</p>
          </div>

          <div class="w-full flex flex-col">
            <label for="email" class="mb-1 font-medium text-gray-700">Email</label>
            <input v-model="user.email" type="email" id="email" :readonly="!isEditing"
              class="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            <p v-if="emailError" class="text-red-600 text-sm">{{ emailError }}</p>
          </div>
        </div>
        <div class="flex gap-4">
          <div class="w-full flex flex-col">
            <label for="gender" class="mb-1 font-medium text-gray-700">Gender</label>
            <select v-model="user.gender" id="gender" :disabled="!isEditing"
              class="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
              <option value="" disabled>Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <p v-if="genderError" class="text-red-600 text-sm">{{ genderError }}</p>
          </div>
          <div class="w-full flex flex-col">
            <label for="dob" class="mb-1 font-medium text-gray-700">Date of Birth</label>
            <input v-model="user.DOB" type="date" id="dob" :disabled="!isEditing"
              class="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
        </div>
        <div class="flex gap-4">
          <div class="w-full flex flex-col">
            <label for="phoneNumber" class="mb-1 font-medium text-gray-700">Phone Number</label>
            <input v-model="user.phoneNumber" type="text" id="phoneNumber" :readonly="!isEditing"
              placeholder="e.g, +1234567890"
              class="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>

          <div class="w-full flex flex-col">
            <label for="access_level" class="mb-1 font-medium text-gray-700">Access Level</label>
            <input :placeholder="(user.access_level || 4).toString()" type="number" id="access_level" required disabled
              class="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
        </div>

        <div class="flex items-center gap-3">
          <p class="block text-sm font-medium text-gray-700">Is Active</p>
          <label for="toogleTwo" class="flex items-center cursor-pointer select-none text-dark dark:text-white">
            <div class="relative">
              <input id="toogleTwo" type="checkbox" class="peer sr-only" v-model="user.is_active"
                :readonly="!isEditing" />
              <div class="h-5 rounded-full shadow-inner bg-gray-3 dark:bg-dark-2 w-14"></div>
              <div
                class="absolute left-0 transition bg-gray-100 rounded-full dot shadow-switch-1 dark:bg-dark-4 -top-1 h-7 w-7 peer-checked:translate-x-full peer-checked:bg-green-600">
              </div>
            </div>
          </label>
        </div>

        <button type="submit" :disabled="isLoading"
          class="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
          :class="isUpdating ? 'bg-gray-300 cursor-not-allowed opacity-50' : ''" v-if="isEditing">
          <span v-if="isUpdating">
            <div
              class="animate-spin inline-block size-6 border-[3px] border-current border-t-transparent text-white rounded-full dark:text-white"
              role="status" aria-label="loading">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                stroke="currentColor" class="h-6 w-6">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
            </div>
          </span>
          <span>Save</span>
        </button>
        <button type="button" @click="editFalse" :class="isEditing ? 'block' : 'hidden'"
          class="w-full mt-3 font-sm bg-gray-200 rounded-lg py-2 px-4 hover:bg-gray-300">Cancel</button>

        <p v-if="isError" class="text-red-500 mt-2">Error updating profile. Please try again.</p>
      </form>
    </div>
  </FixedModal>
</template>
