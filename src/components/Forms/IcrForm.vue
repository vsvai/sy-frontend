<script setup lang="ts">
import type { Ref } from "vue";
import { ErrorMessage, Field, Form } from "vee-validate";
import { QueryClient, useMutation } from "@tanstack/vue-query";
import type { CreateIcr, Icr } from "~/models";
import { addIcr } from "~/service/api";

const emit = defineEmits(["dataRefetch"]);
const queryClient = new QueryClient();
const isSubmitted: Ref<Boolean> = ref(false);
const error: Ref<string> = ref("");

const initial = {
  name: "",
  is_active: true,
};
const mutation = useMutation({
  mutationFn: addIcr,
  retry: 3,
  onSuccess: (data: Icr) => {
    isSubmitted.value = false;
    queryClient.invalidateQueries({ queryKey: ["icrs"] });
    isSubmitted.value = true;
    error.value = "";
    emit("dataRefetch");
  },
  onError: (e: any) => {
    error.value = e.response.data.error;
  },
});
// const submitApp = async (data: CreateIcr) => {
//   mutation.mutate(data);
// };
const isOpen = (e) => {
  isSubmitted.value = false;
};

function onSubmit(values: CreateIcr) {
  // Submit values to API...
  // alert(JSON.stringify(values, null, 2));
  mutation.mutate(values);
}

function isRequired(value) {
  if (value && value.trim()) {
    return true;
  }
  return "This is required";
}
</script>

<script lang="ts">
export default {
  name: "IcrForm",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <FixedModal
    :issubmitted="isSubmitted"
    button="Add New Gateway"
    heading="Add Gateway"
    @open="isOpen"
  >
    <Form :initial-values="initial" @submit="onSubmit">
      <div class="grid gap-y-4">
        <!-- Form Group -->
        <div>
          <label for="email" class="block text-sm mb-2 dark:text-white"
            >Gateway name</label
          >
          <div class="relative">
            <Field
              id="icr_name"
              name="name"
              type="text"
              :rules="isRequired"
              class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
            />
            <ErrorMessage name="name" class="text-red text-xs" />
          </div>
        </div>
        <div>
          <label for="email" class="block text-sm mb-2 dark:text-white"
            >Tenant
          </label>
          <div class="relative">
            <Field
              id="tenant_id"
              name="tenant_id"
              type="text"
              :rules="isRequired"
              class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
            />
            <ErrorMessage name="tenant_id" class="text-red text-xs" />
          </div>
        </div>
        <!-- Checkbox -->
        <div class="flex gap-1 flex-col">
          <label for="remember-me" class="text-sm dark:text-white"
            >Is Active</label
          >

          <label for="is_active" class="relative h-8 w-14 cursor-pointer">
            <Field
              id="is_active"
              name="is_active"
              type="checkbox"
              :value="true"
              class="peer sr-only [&:checked_+_span_svg[data-checked-icon]]:block [&:checked_+_span_svg[data-unchecked-icon]]:hidden"
            />

            <span
              class="absolute inset-y-0 start-0 z-10 m-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-gray-400 transition-all peer-checked:inset-x-6 peer-checked:start-6 peer-checked:text-green-600"
            >
              <svg
                data-unchecked-icon
                xmlns="http://www.w3.org/2000/svg"
                class="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fill-rule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clip-rule="evenodd"
                />
              </svg>

              <svg
                data-checked-icon
                xmlns="http://www.w3.org/2000/svg"
                class="hidden h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fill-rule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clip-rule="evenodd"
                />
              </svg>
            </span>

            <span
              class="absolute inset-0 rounded-full bg-gray-300 transition peer-checked:bg-green-500"
            >
            </span>
          </label>
        </div>

        <!-- <p>Values</p>
        <pre>{{ Object.values(values) }}</pre> -->
        <!-- End Checkbox -->

        <button
          type="submit"
          class="py-3 px-4 inline-flex justify-center items-center gap-2 rounded-md border border-transparent font-semibold bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all text-sm dark:focus:ring-offset-gray-800"
        >
          Create
        </button>
      </div>
    </Form>
  </FixedModal>
</template>
