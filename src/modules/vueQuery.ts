import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";
import type { VueQueryPluginOptions } from "@tanstack/vue-query";

export const install = ({ app }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        networkMode: "always",
      },
      mutations: {
        retry: 3,
        networkMode: "always",
      },
    },
  });
  const options: VueQueryPluginOptions = { queryClient };

  app.use(VueQueryPlugin, options);
};
