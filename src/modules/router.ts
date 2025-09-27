import { type UserModule } from "~/types";

export const install: UserModule = ({ isClient, router }) => {
  if (isClient) {
    router.beforeEach((to, from, next) => {
      const authStore = useAuthStore();
      const { isAuthenticated } = authStore;

      if (isAuthenticated) {
        return next();
      }

      return { name: "login" };
    });
  }
};
