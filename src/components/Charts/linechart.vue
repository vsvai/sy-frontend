<script setup lang="ts">
import AreaChart from "./AreaChart";

const props = defineProps({
  type: {
    type: String,
    default: "AreaChart",
  },
  data: {
    type: Array,
    default: () => [],
  },
  options: {
    type: Object,
    default: () => ({}),
  },
});

// const type = "AreaChart";

// const data = props.data;

// const options = {
//   title: "Robot Performance",
//   hAxis: { title: "No. Of Robots", titleTextStyle: { color: "#333" } },
//   vAxis: { minValue: 0 },
//   chartArea: { width: "100vw", height: "100vh" },
//   width: 700,
//   height: 300,
// };
console.log(props.data);
</script>

<script lang="ts">
export default {
  name: "LineChart",
  components: {
    AreaChart,
    // GChart,
  },
};
</script>

<template>
  <div class="p-2 overflow-y-scroll h-96 flex overflow-x-hidden">
    <AreaChart :type="type" :data="data" :options="options" />

    <!-- <GChart :type="type" :data="data" :options="options" /> -->
  </div>
</template>
