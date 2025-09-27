<script setup lang="ts">
import { QueryClient, useMutation, useQuery } from "@tanstack/vue-query";
import type { Icr } from "~/models";
import { deleteIcr, fetchIcr } from "~/service/api";

const router = useRouter();
const deviceId = router.currentRoute.value.fullPath
  .split("/")[2]
  ?.split("#")[0];

const {
  isLoading,
  // error,
  data: icr,
  // refetch: refetchIcr,
} = useQuery(["icr", deviceId], () => fetchIcr(deviceId), {
  staleTime: 60000,
});
const queryClient = new QueryClient();
const { mutate: removeIcr, error: errorInRemoveIcr } = useMutation(
  () => deleteIcr(deviceId ?? ""),
  {
    onSuccess: () => {
      queryClient.invalidateQueries(["robots"]);
      queryClient.setQueriesData(["robots"], (oldData: Icr[]) =>
        oldData.filter(({ id }) => id !== icr.value?.id)
      );
      router.back();
    },
  }
);

const goBack = () => {
  router.back();
};

const deleteAction = () => {
  removeIcr();
};
</script>

<script lang="ts">
export default {
  name: "DevicePage",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <div class="w-full h-full">
    <ToolBar :heading="icr?.name ?? '...'">
      <div class="flex gap-2">
        <div class="flex items-center space-x-4">
          <button
            type="button"
            class="inline-flex border-2 rounded-md border-black items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
          >
            <svg
              aria-hidden="true"
              class="mr-1 -ml-1 w-5 h-5"
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z"
              ></path>
              <path
                fill-rule="evenodd"
                d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"
                clip-rule="evenodd"
              ></path>
            </svg>
            Edit
          </button>
        </div>
        <WarningDialog
          heading="Confirm"
          body="Are you sure you want to
              Delete?"
              id="deleteRobot"
          @accept="deleteAction"
        >
          <div
            class="inline-flex items-center text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-red-500 dark:hover:bg-red-600 dark:focus:ring-red-900"
          >
            <svg
              aria-hidden="true"
              class="w-5 h-5 mr-1.5 -ml-1"
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fill-rule="evenodd"
                d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                clip-rule="evenodd"
              ></path>
            </svg>
            Delete
          </div>
        </WarningDialog>
        <button
          class="inline-flex border-2 rounded-md border-black items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
          @click="goBack"
        >
          Back
        </button>
      </div>
    </ToolBar>
    <div class="h-full overflow-y-auto">
      <div class="flex flex-col h-full gap-4 space-evenly">
        <TheTabs :headings="['devices', 'active', 'warning', 'WIFI', 'LORA']">
          <template #devices>
            <div class="flex flex-col h-full gap-4 p-1 space-evenly">
              <div v-if="isLoading" class="h-[30rem]">
                <Loading />
              </div>
              <section
                v-if="icr"
                class="bg-white dark:bg-gray-900 flex justify-evenly"
              >
                <div class="py-8 px-4 mx-auto max-w-xl lg:py-16">
                  <h2
                    class="mb-2 text-xl font-semibold leading-none text-gray-900 md:text-2xl dark:text-white"
                  >
                    {{ icr.name ?? "" }}
                  </h2>
                  <p
                    class="mb-4 text-xl font-extrabold leading-none text-gray-900 md:text-2xl dark:text-white"
                  >
                    {{ icr.id ?? "" }}
                  </p>
                  <dl>
                    <dt
                      class="mb-2 font-semibold leading-none text-gray-900 dark:text-white"
                    >
                      Worker : {{ icr.alloted_worker ?? "" }}
                    </dt>
                    <dd
                      class="mb-4 font-light text-gray-500 sm:mb-5 dark:text-gray-400"
                    >
                      Updated At :
                      {{ new Date(icr.updated_at).toLocaleString() ?? "" }}
                      <br />
                      Created At :
                      {{ new Date(icr.created_at).toLocaleString() ?? "" }}
                    </dd>
                  </dl>
                  <dl class="flex items-center space-x-6">
                    <div>
                      <dt
                        class="mb-2 font-semibold leading-none text-gray-900 dark:text-white"
                      >
                        Connection Type
                      </dt>
                      <dd
                        class="mb-4 font-light text-gray-500 sm:mb-5 dark:text-gray-400"
                      >
                        {{ icr.connection_mode ?? "" }}
                      </dd>
                    </div>
                    <div>
                      <dt
                        class="mb-2 font-semibold leading-none text-gray-900 dark:text-white"
                      >
                        Active
                      </dt>
                      <dd
                        class="mb-4 font-light text-gray-500 sm:mb-5 dark:text-gray-400"
                      >
                        {{ icr.is_active }}
                      </dd>
                    </div>
                  </dl>

                  <p class="text-red-400 p-2">{{ errorInRemoveIcr }}</p>
                </div>
                <svg
                  version="1.0"
                  xmlns="http://www.w3.org/2000/svg"
                  width="352.000000pt"
                  height="352.000000pt"
                  viewBox="0 0 752.000000 752.000000"
                  preserveAspectRatio="xMidYMid meet"
                >
                  <metadata>
                    Created by potrace 1.16, written by Peter Selinger 2001-2019
                  </metadata>
                  <g
                    transform="translate(0.000000,752.000000) scale(0.100000,-0.100000)"
                    fill="#000000"
                    stroke="none"
                  >
                    <path
                      d="M3994 5620 c-263 -33 -515 -129 -725 -275 -116 -81 -319 -287 -397
-404 -152 -227 -236 -465 -264 -746 -14 -150 -8 -189 35 -215 38 -24 59 -25
96 -5 38 19 48 52 55 170 17 336 167 658 419 902 123 119 221 187 369 258 191
91 381 135 588 135 226 0 411 -44 615 -145 156 -77 271 -161 391 -287 232
-243 356 -531 383 -887 7 -101 11 -117 31 -133 34 -28 68 -33 104 -15 54 25
61 58 47 213 -32 366 -179 694 -426 953 -238 249 -528 406 -862 466 -106 19
-361 27 -459 15z"
                    />
                    <path
                      d="M4045 5090 c-411 -52 -755 -346 -869 -741 -34 -119 -52 -276 -36
-324 15 -44 58 -69 106 -61 53 10 70 42 77 143 39 544 565 917 1082 768 351
-102 591 -400 621 -771 8 -100 27 -131 85 -140 31 -5 42 -1 69 23 33 30 34 31
32 109 -7 267 -115 511 -312 704 -188 183 -418 282 -687 294 -54 3 -129 1
-168 -4z"
                    />
                    <path
                      d="M4119 4285 c-60 -19 -131 -83 -160 -143 -29 -58 -31 -166 -5 -224 44
-101 135 -158 252 -158 156 0 265 108 266 264 0 110 -64 213 -158 252 -52 22
-142 26 -195 9z m134 -195 c33 -26 41 -63 23 -99 -30 -56 -103 -62 -140 -9
-24 34 -19 66 13 99 34 34 68 37 104 9z"
                    />
                    <path
                      d="M4162 3695 c-18 -8 -37 -26 -42 -40 -6 -15 -10 -82 -10 -151 l0 -124
-997 0 c-944 0 -1000 -1 -1038 -19 -50 -22 -101 -79 -115 -128 -8 -26 -10
-184 -8 -499 l3 -461 30 -48 c20 -32 45 -56 74 -72 l44 -23 1359 0 c1325 0
1360 0 1397 19 50 26 97 81 110 128 14 49 15 904 1 953 -13 49 -66 109 -114
131 -36 17 -70 19 -298 19 l-258 0 0 125 c0 70 -5 135 -11 148 -20 43 -79 63
-127 42z m626 -935 c2 -391 1 -426 -15 -437 -13 -10 -291 -13 -1309 -13 -711
0 -1299 3 -1308 6 -14 5 -16 53 -16 433 0 235 3 431 7 434 3 4 599 6 1322 5
l1316 -3 3 -425z"
                    />
                    <path
                      d="M2365 2841 c-72 -30 -78 -145 -9 -171 34 -13 525 -13 559 0 31 12 58
69 49 105 -3 14 -20 36 -36 50 l-30 25 -256 -1 c-141 0 -266 -4 -277 -8z"
                    />
                    <path
                      d="M3178 2835 c-40 -22 -56 -81 -34 -124 19 -36 50 -51 107 -51 84 0
129 94 76 156 -29 33 -106 43 -149 19z"
                    />
                    <path
                      d="M3544 2840 c-59 -24 -72 -104 -25 -151 50 -50 150 -37 176 23 37 90
-55 167 -151 128z"
                    />
                  </g>
                </svg>
              </section>
            </div>
          </template>
          <template #active>
            <button
              id="profile-tab"
              class="inline-block p-4 uppercase rounded-t-lg"
              data-tabs-target="#profile"
              type="button"
              role="tab"
              aria-controls="profile"
              aria-selected="false"
            >
              active
            </button>
          </template>
          <template #warning>
            <button
              id="profile-tab"
              class="inline-block p-4 uppercase rounded-t-lg"
              data-tabs-target="#profile"
              type="button"
              role="tab"
              aria-controls="profile"
              aria-selected="false"
            >
              warning
            </button>
          </template>
        </TheTabs>
      </div>
    </div>
  </div>
</template>
