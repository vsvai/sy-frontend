/* eslint-disable import/order */
import "@unocss/reset/tailwind.css";
import "uno.css";
import "./styles/main.css";
import App from "./App.vue";
import Previewer from "virtual:vue-component-preview";
import type { UserModule } from "./types";
import { ViteSSG } from "vite-ssg";
import generatedRoutes from "~pages";
import { setupLayouts } from "virtual:generated-layouts";
import { keycloak } from "./service/auth";
import "./../preline";
import("preline");

const routes = setupLayouts(generatedRoutes);

// https://github.com/antfu/vite-ssg
export const createApp = ViteSSG(
  App,
  { routes, base: import.meta.env.BASE_URL },
  async (ctx) => {
    // install all modules under `modules/`
    Object.values(
      import.meta.glob<{ install: UserModule }>("./modules/*.ts", {
        eager: true,
      })
    ).forEach((i) => i.install?.(ctx));

    const result = await keycloak.init({
      onLoad: "login-required",
      checkLoginIframe: false,
      enableLogging: true,
    });
    if (!result) {
      // TODO: should be removed or replaced with a better solution?
      // window.location.reload();
    }
    ctx.app.use({
      async install() {
        useAuthStore().setupAuthListener();
      },
    });
    ctx.app.use(Previewer);
  }
);
