<script setup lang="ts">
import { ref } from 'vue';
import axios from 'axios';


const isEditing = ref(false); // Reactive state to manage edit mode

const editTrue = () => {
  isEditing.value = true;
}

const editFalse = () => {
  isEditing.value = false;
}

const user = ref({
  name: '',
  photo: '',
  email: '',
  access_level: 1,
  is_active: true,
});

const preview = ref(); // For image preview

const handleFileChange = (event) => {
  const file = event.target.files[0];
  if (file) {
    user.value.photo = file;

    // Create a preview URL for the selected image
    preview.value = URL.createObjectURL(file);
  }
};

const handleSubmit = async () => {
  try {
    const formData = new FormData();
    Object.keys(user.value).forEach(key => {
      formData.append(key, user.value[key]);
    });

    const url = '/api/users';
    const response = await axios.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    console.log('User created:', response.data);
  } catch (error) {
    console.error('Error creating user:', error);
  }
};
</script>

<script lang="ts">
export default {
  name: "UserForm",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <!-- <div class="h-screen flex justify-center"> -->
    <div class="max-w-md mx-auto p-4 bg-white rounded-lg overflow-auto"> <!-- shadow-md mt-16-->

    <!-- <h2 class="text-xl font-semibold mb-4">User Form</h2> -->
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div class="flex flex-col">
        <label for="name" class="mb-1 font-medium text-gray-700">Name</label>
        <input v-model="user.name" type="text" id="name" required :readonly="!isEditing"
          class="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
      </div>

      <!-- <div class="flex flex-col">
        <label for="photo" class="mb-1 font-medium text-gray-700">Photo URL:</label>
        <input v-model="user.photo" type="text" id="photo"
          class="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
      </div> -->

      <div class="flex flex-col">
        <label for="photo" class="mb-1 font-medium text-gray-700">Image</label>
        <input @change="handleFileChange" type="file" id="photo" accept="image/*"
          class="block w-full text-sm text-gray-500
        file:me-4 file:py-1 file:px-3
        file:rounded-lg file:border-0
        file:text-sm
        file:bg-blue-600 file:text-white
        hover:file:bg-blue-700
        file:disabled:opacity-50 file:disabled:pointer-events-none
        dark:text-neutral-500
        dark:file:bg-blue-500
        dark:hover:file:bg-blue-400 file:cursor-pointer" />
        <p v-if="preview" class="mt-2 text-gray-500">Preview</p>
        <img v-if="preview" :src="preview" alt="Photo Preview" class="mt-2 max-w-full w-16 h-16 rounded-full shadow-sm"/>
      </div>

      <div class="flex flex-col">
        <label for="email" class="mb-1 font-medium text-gray-700">Email</label>
        <input v-model="user.email" type="email" id="email" required :readonly="!isEditing"
          class="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
      </div>

      <div class="flex flex-col">
        <label for="access_level" class="mb-1 font-medium text-gray-700">Access Level</label>
        <input v-model.number="user?.access_level" type="number" id="access_level" required disabled
          class="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
      </div>

      <div class="flex items-center">
        <input v-model="user.is_active" type="checkbox" id="is_active"
          class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" />
        <label for="is_active" class="ml-2 block text-gray-700">Is Active</label>
      </div>

      <button type="submit"
        class="w-full bg-#66b741 text-white py-2 px-4 rounded-md shadow-sm focus:outline-none"
        :class="isEditing ? 'block' : 'hidden'">
        Save
      </button>
      <button @click="editTrue" type="button" :class="isEditing ? 'hidden' : 'block'" class="w-full bg-#66b741 text-white py-2 px-4 rounded-md shadow-sm focus:outline-none">
          Edit
      </button>
      <button type="button" @click="editFalse" :class="isEditing ? 'block' : 'hidden'" class="w-full mt-3 font-sm bg-gray-200 rounded-lg py-2 px-4 hover:bg-gray-300">Cancel</button>
    </form>
  </div>
<!-- </div> -->
</template>
