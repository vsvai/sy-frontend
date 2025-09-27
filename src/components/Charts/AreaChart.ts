import type { PropType } from "vue";
import { defineComponent, h } from "vue";

import { GChart } from "vue-google-charts";
import type {
  GoogleChartOptions,
  GoogleChartWrapperChartType,
  GoogleDataTable,
} from "vue-google-charts/dist/types";

export default defineComponent({
  name: "AreaChart",
  components: {
    GChart,
  },
  props: {
    data: {
      type: Array as PropType<
        GoogleDataTable | Record<string, any> | unknown[][] | null
      >,
      default: () => [],
    },
    options: {
      type: Object as PropType<GoogleChartOptions>,
      default: () => {},
    },
    type: {
      type: String as PropType<GoogleChartWrapperChartType>,
      default: "LineChart",
    },
  },
  setup(props) {
    const { data, options, type } = props;
    return () =>
      h(GChart, {
        data,
        options,
        type,
      });
  },
});
