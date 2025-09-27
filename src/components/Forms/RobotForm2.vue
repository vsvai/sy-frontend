<script setup lang="ts">
import { QueryClient, useMutation, useQuery } from "@tanstack/vue-query";
import { ErrorMessage, Field, Form } from "vee-validate";
import * as z from "zod";
import { toTypedSchema } from "@vee-validate/zod";
import { defineEmits, ref, computed } from "vue";
import { useAuthStore } from "~/stores/authStore";

import type { Ref } from "vue";

import type {
  CreateMonitorBot,
  CreateRobot,
  MonitoringBot,
  Robot,
} from "~/models";

import { addRobot, createMonitorBot, fetchBlocks } from "~/service/api";
import { storeToRefs } from "pinia";
import FixedModal from "../FixedModal.vue";

// defineProps is required for props to be typed
const emit = defineEmits(["dataRefetch"]);

const initialRobot: CreateRobot = {
  name: "",
  blockId: "",
  panels_count: 0,
  connection_type: "wifi",
  is_active: true,
};

const validateRobot = toTypedSchema(
  z.object({
    name: z.string().nonempty("Field is required"),
    blockId: z.string().nonempty("Field is required"),
    panels_count: z.string().nonempty("Field is required"),
    connection_type: z.string().nonempty("Field is required"),
    is_active: z.boolean().default(true),
  })
);

const initialMonitor: CreateMonitorBot = {
  name: "",
  blockId: "",
  is_active: true,
  connection_type: "wifi",
  software_version: "1.23.1v",
  hardware_version: "1.23.1v",
};
const queryClient = new QueryClient();

const toggle: Ref<Boolean> = ref(true);
const isSubmitted: Ref<Boolean> = ref(false);
const error: Ref<string> = ref("");

// const { data: icrs } = useQuery({
//   queryKey: ["icrs"],
//   queryFn: fetchIcrs,
//   staleTime: 60000,
// });

// const icrOptions = computed(() => {
//   return icrs.value?.map((icr) => {
//     return {
//       label: icr.name,
//       value: icr.id,
//     };
//   });
// });

const { selectedOrganization } = storeToRefs(useAuthStore())

const { data: blocks } = useQuery({
  queryKey: ["blocks", selectedOrganization.value],
  queryFn: () => fetchBlocks(selectedOrganization.value ?? ''),
  enabled: !!selectedOrganization.value,
  staleTime: 60000,
});

const blockOptions = computed(() => {
  return blocks.value?.map((block) => {
    return {
      label: block.name,
      value: block.id,
    };
  });
});

const mutation = useMutation({
  mutationFn: (data: CreateRobot) => addRobot(data),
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

const { mutate: addMonitor } = useMutation({
  mutationFn: (data: any) => createMonitorBot(data),
  onSuccess: (data: MonitoringBot) => {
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
  data.panels_count = Number(data.panels_count);
  // data.start_timings = data.start_timings.map((time) =>
  //   Number(time.replace(":", ""))
  // );
  const createRobot: CreateRobot = data;
  // console.log(createRobot);
  mutation.mutate(createRobot);
};

const submitMonitorRobot = async (data: any) => {
  const createMonitor: CreateMonitorBot = data;
  // console.log(createMonitor);
  addMonitor(createMonitor);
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
  <FixedModal :issubmitted="isSubmitted" button="Add New Robot" heading="'Add Robot'"
    @open="isOpen">
    <div class="flex justify-center flex-col">
      <div v-if="false" class="flex gap-4 justify-center w-full">
        <div class="inline-flex rounded-lg border border-gray-100 bg-gray-100 p-1">
          <button :class="{
            'inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm text-blue-500 shadow-sm focus:relative':
              toggle || false,
            'inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm text-gray-500 hover:text-gray-700 focus:relative':
              !toggle || false,
          }" @click="() => {
            toggle = true;
          }
            ">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
              stroke="currentColor" class="w-4 h-4">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>

            Robot
          </button>

          <button disabled :class="{
            'inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm text-blue-500 shadow-sm focus:relative':
              !toggle || false,
            'inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm text-gray-500 hover:text-gray-700 focus:relative':
              toggle || false,
          }" @click="() => {
            toggle = false;
          }
            ">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
              stroke="currentColor" class="w-4 h-4">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M12 9v3.75m0-10.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286zm0 13.036h.008v.008H12v-.008z" />
            </svg>

            Monitor
          </button>
        </div>
      </div>
      <!-- v-slot="{ values: robotData }" -->
      <!-- Form 1 -->
      <Form v-show="toggle" :validation-schema="validateRobot" :initial-values="initialRobot" @submit="submitRobot">
        <div class="grid gap-y-4">
          <!-- Form Group -->
          <div class="flex gap-2">
            <div class="w-full">
              <label for="robot_name" class="block text-sm mb-2 dark:text-white">Robot Name
              </label>
              <Field id="robot_name" name="name" type="text"
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400" />
              <ErrorMessage name="name" class="text-red text-xs" />
            </div>
          </div>
          <!-- Form Group -->
          <div class="flex gap-2">
            <div class="w-full">
              <label for="selectIcr" class="block text-sm mb-2 dark:text-white">Select The Block
              </label>
              <Field id="selectBlock" name="blockId" as="select"
                class="py-3 px-4 block appearance-none w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400">
                <span class="pointer-events-none absolute inset-y-0 right-0 ml-3 flex items-center pr-2">
                  <svg class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd"
                      d="M10 3a.75.75 0 01.55.24l3.25 3.5a.75.75 0 11-1.1 1.02L10 4.852 7.3 7.76a.75.75 0 01-1.1-1.02l3.25-3.5A.75.75 0 0110 3zm-3.76 9.2a.75.75 0 011.06.04l2.7 2.908 2.7-2.908a.75.75 0 111.1 1.02l-3.25 3.5a.75.75 0 01-1.1 0l-3.25-3.5a.75.75 0 01.04-1.06z"
                      clip-rule="evenodd" />
                  </svg>
                </span>
                <option disabled selected :value="-1">Select a Block</option>
                <option v-for="block in blockOptions" :key="block.value" :value="block.value">
                  {{ block.label }}
                </option>
              </Field>
              <ErrorMessage name="name" class="text-red text-xs" />
            </div>

            <div class="w-full">
              <label for="selectConnect" class="block text-sm mb-2 dark:text-white">Connection Type
              </label>
              <Field id="selectConnect" name="connection_type" as="select"
                class="py-3 px-4 block appearance-none w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400">
                <span class="pointer-events-none absolute inset-y-0 right-0 ml-3 flex items-center pr-2">
                  <svg class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd"
                      d="M10 3a.75.75 0 01.55.24l3.25 3.5a.75.75 0 11-1.1 1.02L10 4.852 7.3 7.76a.75.75 0 01-1.1-1.02l3.25-3.5A.75.75 0 0110 3zm-3.76 9.2a.75.75 0 011.06.04l2.7 2.908 2.7-2.908a.75.75 0 111.1 1.02l-3.25 3.5a.75.75 0 01-1.1 0l-3.25-3.5a.75.75 0 01.04-1.06z"
                      clip-rule="evenodd" />
                  </svg>
                </span>
                <option disabled selected :value="-1">
                  Select the Connection Type
                </option>
                <option value="wifi">WIFI</option>
                <option value="sim">SIM</option>
                <option value="lorawan">LORA</option>
              </Field>
              <ErrorMessage name="name" class="text-red text-xs" />
            </div>
          </div>
          <!-- <div class="flex gap-2">
            <div class="w-full">
              <label
                for="start_timing1"
                class="block text-sm mb-2 dark:text-white"
                >Start Timing 1
              </label>
              <Field
                id="start_timing1"
                name="start_timings[0]"
                type="time"
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
              />
              <ErrorMessage name="start_timings[0]" class="text-red text-xs" />
            </div>
            <div class="w-full">
              <label
                for="start_timing2"
                class="block text-sm mb-2 dark:text-white"
                >Start Timing 2
              </label>
              <Field
                id="start_timing2"
                name="start_timings[1]"
                type="time"
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
              />
              <ErrorMessage name="start_timings[1]" class="text-red text-xs" />
            </div>
          </div>
          <div class="flex gap-2">
            <div class="w-full">
              <label
                for="software_version"
                class="block text-sm mb-2 dark:text-white"
                >Software version
              </label>
              <Field
                id="software_version"
                name="software_version"
                type="text"
                disabled
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
              />
              <ErrorMessage name="software_version" class="text-red text-xs" />
            </div>
            <div class="w-full">
              <label
                for="hardware_version"
                class="block text-sm mb-2 dark:text-white"
                >Hardware version
              </label>
              <Field
                id="hardware_version"
                name="hardware_version"
                type="text"
                disabled
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
              />
              <ErrorMessage name="hardware_version" class="text-red text-xs" />
            </div>
          </div> -->
          <div class="flex justify-between gap-4">
            <div class="w-[50%]">
              <label for="panels" class="block text-sm mb-2 dark:text-white">Panels Count
              </label>
              <Field id="panels" name="panels_count" type="number"
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400" />
              <ErrorMessage name="panels_count" class="text-red text-xs" />
            </div>
            <div class="flex gap-1 w-[50%] flex-col justify-between h-16">
              <label for="remember-me" class="text-sm dark:text-white">Is Active</label>

              <label for="is_active" class="relative h-8 w-14 cursor-pointer">
                <Field id="is_active" name="is_active" type="checkbox" :value="true"
                  class="peer sr-only [&:checked_+_span_svg[data-checked-icon]]:block [&:checked_+_span_svg[data-unchecked-icon]]:hidden" />

                <span
                  class="absolute inset-y-0 start-0 z-10 m-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-gray-400 transition-all peer-checked:inset-x-6 peer-checked:start-6 peer-checked:text-green-600">
                  <svg data-unchecked-icon xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20"
                    fill="currentColor">
                    <path fill-rule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clip-rule="evenodd" />
                  </svg>

                  <svg data-checked-icon xmlns="http://www.w3.org/2000/svg" class="hidden h-4 w-4" viewBox="0 0 20 20"
                    fill="currentColor">
                    <path fill-rule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clip-rule="evenodd" />
                  </svg>
                </span>

                <span class="absolute inset-0 rounded-full bg-gray-300 transition peer-checked:bg-green-500">
                </span>
              </label>
            </div>
          </div>
          <!-- End Form Group -->
          <!-- Checkbox -->

          <!-- End Checkbox -->

          <button type="submit"
            class="py-3 px-4 inline-flex justify-center items-center gap-2 rounded-md border border-transparent bg-#66b741 text-white hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all text-sm dark:focus:ring-offset-gray-800">
            Create
          </button>
        </div>

        <!-- {{ robotData && Object.values(robotData) }} -->
      </Form>
      <!-- End Form -->
      <!-- Form 2 -->
      <Form v-show="!toggle" :initial-values="initialMonitor" @submit="submitMonitorRobot">
        <div class="grid gap-y-4 my-4">
          <!-- Form Group -->
          <div class="flex gap-2">
            <div class="w-full">
              <label for="Monitor_name" class="block text-sm mb-2 dark:text-white">Monitor Name
              </label>
              <Field id="Monitor_name" name="name" type="text"
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400" />
              <ErrorMessage name="name" class="text-red text-xs" />
            </div>
            <!-- End Form Group -->
            <div class="w-full">
              <label for="selectIcr" class="block text-sm mb-2 dark:text-white">Select The Gateway
              </label>
              <Field id="selectIcr" name="icr" as="select"
                class="py-3 px-4 block appearance-none w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400">
                <span class="pointer-events-none absolute inset-y-0 right-0 ml-3 flex items-center pr-2">
                  <svg class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd"
                      d="M10 3a.75.75 0 01.55.24l3.25 3.5a.75.75 0 11-1.1 1.02L10 4.852 7.3 7.76a.75.75 0 01-1.1-1.02l3.25-3.5A.75.75 0 0110 3zm-3.76 9.2a.75.75 0 011.06.04l2.7 2.908 2.7-2.908a.75.75 0 111.1 1.02l-3.25 3.5a.75.75 0 01-1.1 0l-3.25-3.5a.75.75 0 01.04-1.06z"
                      clip-rule="evenodd" />
                  </svg>
                </span>
                <option disabled selected :value="-1">Select a gateway</option>
                <option v-for="icr in icrOptions" :key="icr.value" :value="icr.value">
                  {{ icr.label }}
                </option>
              </Field>
              <ErrorMessage name="name" class="text-red text-xs" />
            </div>
          </div>
          <!-- Form Group -->
          <div class="flex gap-2">
            <div class="w-full">
              <label for="email" class="block text-sm mb-2 dark:text-white">
                Device euId
              </label>
              <Field id="deviceEUI" name="deviceEUI" type="text"
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400" />
              <ErrorMessage name="deviceEUI" class="text-red text-xs" />
            </div>
          </div>

          <div class="flex gap-2">
            <div class="w-full">
              <label for="software_version" class="block text-sm mb-2 dark:text-white">Software version
              </label>
              <Field id="software_version" name="software_version" type="text" disabled
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400" />
              <ErrorMessage name="software_version" class="text-red text-xs" />
            </div>
            <div class="w-full">
              <label for="hardware_version" class="block text-sm mb-2 dark:text-white">Hardware version
              </label>
              <Field id="hardware_version" name="hardware_version" type="text" disabled
                class="py-3 px-4 block w-full border-gray-200 border-1 rounded-md text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400" />
              <ErrorMessage name="hardware_version" class="text-red text-xs" />
            </div>
          </div>
          <div class="flex gap-1 flex-col">
            <label for="remember-me" class="text-sm dark:text-white">Is Active</label>

            <label for="is_active" class="relative h-8 w-14 cursor-pointer">
              <Field id="is_active" name="is_active" type="checkbox" :value="true"
                class="peer sr-only [&:checked_+_span_svg[data-checked-icon]]:block [&:checked_+_span_svg[data-unchecked-icon]]:hidden" />

              <span
                class="absolute inset-y-0 start-0 z-10 m-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-gray-400 transition-all peer-checked:inset-x-6 peer-checked:start-6 peer-checked:text-green-600">
                <svg data-unchecked-icon xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20"
                  fill="currentColor">
                  <path fill-rule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clip-rule="evenodd" />
                </svg>

                <svg data-checked-icon xmlns="http://www.w3.org/2000/svg" class="hidden h-4 w-4" viewBox="0 0 20 20"
                  fill="currentColor">
                  <path fill-rule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clip-rule="evenodd" />
                </svg>
              </span>

              <span class="absolute inset-0 rounded-full bg-gray-300 transition peer-checked:bg-green-500">
              </span>
            </label>
          </div>
          <!-- End Form Group -->
          <!-- Checkbox -->

          <!-- End Checkbox -->

          <button type="submit"
            class="py-3 px-4 inline-flex justify-center items-center gap-2 rounded-md border border-transparent font-semibold bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all text-sm dark:focus:ring-offset-gray-800">
            Create
          </button>
        </div>
      </Form>
      <!-- End Form -->
    </div>
  </FixedModal>
</template>
