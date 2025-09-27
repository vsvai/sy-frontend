<script setup lang="ts">
import { QueryClient, useMutation } from "@tanstack/vue-query";
import { ErrorMessage, Field, Form } from "vee-validate";
import * as z from "zod";
import { toTypedSchema } from "@vee-validate/zod";

import type { Ref } from "vue";

import type { Robot, UpdateConfig } from "~/models";

import { sendUpdateCommand } from "~/service/api";

const props = withDefaults(
  defineProps<{
    robots: string[];
  }>(),
  {
    robots: () => [],
  }
);
const emit = defineEmits(["dataRefetch"]);

// defineProps is required for props to be typed

const latest_robots: Ref<any[]> = ref([]);

watchEffect(() => (latest_robots.value = props.robots));
const initialUpdateConfig: any = computed(() => {
  return {
    robots: latest_robots.value,
    brush_speed: 60,
    drive_speed: 60,
    start_timings: [-1, -1],
  };
});

const validateUpdateConfig = toTypedSchema(
  z.object({
    robots: z
      .array(z.string().nonempty("Field is required"))
      .min(1)
      .default([]),
    brush_speed: z.preprocess((input) => {
      const processed = z
        .string()
        .regex(/^\d+$/)
        .transform(Number)
        .safeParse(input);
      return processed.success ? processed.data : input;
    }, z.number().min(0).max(100).default(0)),
    drive_speed: z.preprocess((input) => {
      const processed = z
        .string()
        .regex(/^\d+$/)
        .transform(Number)
        .safeParse(input);
      return processed.success ? processed.data : input;
    }, z.number().min(0).max(100).default(0)),
    start_timings: z
      .array(z.string().nonempty("Field is required"))
      .max(5)
      .default([]),
  })
);

const queryClient = new QueryClient();

const toggle: Ref<Boolean> = ref(true);
const isSubmitted: Ref<Boolean> = ref(false);
const error: Ref<string> = ref("");

const { mutate, isLoading, isError } = useMutation({
  mutationFn: (data: UpdateConfig) => sendUpdateCommand(data),
  onSuccess: (data: Robot) => {
    queryClient.invalidateQueries({ queryKey: ["robots"] });
    isSubmitted.value = true;
    error.value = "";
    emit("dataRefetch"); // make a optimize way of doing it soon
  },
  onError: (e: any) => {
    error.value = e.response.data.error;
  },
});

const submitRobot = async (data: any) => {
  data.brush_speed = Number(data.brush_speed);
  data.drive_speed = Number(data.drive_speed);
  data.start_timings = data.start_timings.map((time) =>
    Number(time.replace(":", ""))
  );
  // console.log("submitRobot", data);
  const createRobot: UpdateConfig = data;
  mutate(createRobot);
};

const isOpen = (e) => {
  isSubmitted.value = false;
};
</script>

<script lang="ts">
export default {
  name: "RobotForm",
};
</script>

<template>
  <FixedModal :issubmitted="isSubmitted" :button="`Update Config (${latest_robots.length})`" :button-class="!(robots.length > 0)
      ? `border-e px-4 py-2.3 text-sm/none text-gray-600 hover:bg-gray-50 hover:text-gray-700`
      : 'border-e px-4 py-2.3 text-sm/none text-white hover:bg-green:700 hover:text-white bg-#fdb534'
    " :heading="toggle ? `Update Robot (${latest_robots.length})` : 'Update Monitoring'
      " :disable="!(robots.length > 0)" @open="isOpen">
    <div class="flex justify-center flex-col">
      <Form v-slot="{ values: robotData, errors, meta }" :validation-schema="validateUpdateConfig"
        :initial-values="initialUpdateConfig" @submit="submitRobot">
        <div class="grid gap-y-4 my-4">
          <!-- Form Group -->
          <div class="flex gap-2">
            <div class="w-full">
              <label for="drive_speed" class="block text-sm mb-2 dark:text-white">Drive Speed
              </label>
              <Field id="drive_speed" name="drive_speed" type="text"
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400" />
              <ErrorMessage name="drive_speed" class="text-red text-xs" />
            </div>
            <div class="w-full">
              <label for="brush_speed" class="block text-sm mb-2 dark:text-white">Brush Speed
              </label>
              <Field id="brush_speed" name="brush_speed" type="text"
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400" />
              <ErrorMessage name="brush_speed" class="text-red text-xs" />
            </div>
          </div>
          <div class="flex gap-2">
            <div class="w-full">
              <label for="start_timing1" class="block text-sm mb-2 dark:text-white">Start Timing 1
              </label>
              <Field id="start_timing1" name="start_timings[0]" type="time"
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400" />
              <ErrorMessage name="start_timings[0]" class="text-red text-xs" />
            </div>
            <div class="w-full">
              <label for="start_timing2" class="block text-sm mb-2 dark:text-white">Start Timing 2
              </label>
              <Field id="start_timing2" name="start_timings[1]" type="time"
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400" />
              <ErrorMessage name="start_timings[1]" class="text-red text-xs" />
            </div>
          </div>

          <!-- End Form Group -->
          <!-- Checkbox -->

          <!-- End Checkbox -->

          <button type="submit" :class="{
            'bg-gray ': !(Object.keys(errors)?.length > 0) && !meta.dirty,
            'bg-red': isError,
          }"
            class="py-3 px-4 flex w-full items-center gap-2 rounded-md border border-transparent font-semibold bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all text-sm dark:focus:ring-offset-gray-800">
            <span v-if="!isLoading && !isError" class="justify-self-center w-full pl-8">
              Update</span>
            <span v-if="isLoading" class="justify-self-center w-full pl-8">
              Updating</span>
            <span v-if="isError" class="justify-self-center w-full pl-8">
              Retry</span>
            <svg v-if="isLoading" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
              stroke="currentColor" class="animate-spin w-6 h-6">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>

            <svg v-if="isError" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
              stroke="currentColor" class="w-6 h-6 justify-self-end">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            <svg v-if="!isLoading && !isError" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
              stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
            </svg>
          </button>
        </div>

        <!-- {{ robotData && errors }} -->
      </Form>
      <!-- End Form -->
    </div>
  </FixedModal>
</template>
