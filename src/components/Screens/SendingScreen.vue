<script setup lang="ts">
// import { storeToRefs } from "pinia";
import { useAnalyticsStore } from "~/stores/analyticsStore";
import { useRobotStore } from "~/stores/robotStore";
import { useQuery } from "@tanstack/vue-query";

// const openFilter = ref(false);
const analyticsStore = useAnalyticsStore();
// const { analytics } = storeToRefs(analyticsStore);
const { getNewSending } = analyticsStore;
const { getRobots } = useRobotStore();
const { data: robots } = useQuery({
  queryKey: ["robots"],
  queryFn: getRobots,
  staleTime: 60000,
});

// const filterField = ref("");
// const filterby = ref("name");
// const filterOption = ref({
//   name: "Name",
//   data: "Data",
//   analytic: "Analytic",
//   event: "Event",
// });

// const handleToggleFilter = () => {
//   const dropdownAction = document.getElementById("dropdownAction");
//   dropdownAction?.classList.toggle("hidden");
// };

const { data: uplinkData } = useQuery(["uplinkData"], getNewSending, {
  staleTime: 1000 * 60,
  refetchInterval: 1000 * 60,
  onError: (err: any) => {
    console.log(err);
  },
});
</script>

<script lang="ts">
export default {
  name: "SendingScreen",
  inheritAttrs: false,
  customOptions: {},
};
</script>

<template>
  <div v-if="robots" class="mt-[-0.5rem]">
    <TheTable v-if="uplinkData" :data="uplinkData
        .filter(({ robot_id }) =>
          robots?.map(({ id }) => id).includes(robot_id)
        )
        .map((i) => ({
          ...i,
          robot: robots?.find(({ id }) => id === i.robot_id)?.name,
          name: i._id,
          state: i._id,
          updated_at: i.updatedAt,
        }))
      " :columns="['name', 'robot', 'state']" :actions="[]" :on-action="[
        () => {
          return false;
        },
      ]" :loading="false" @selected="() => {
          return false;
        }
        " @clicked="() => {
          return false;
        }
        " />
    <Loading v-else />
  </div>
</template>
