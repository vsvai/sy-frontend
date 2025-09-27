import { fetchProfile, updateMyProfile } from "../service/api";

import type { KeycloakProfile } from "keycloak-js";
/* eslint-disable import/order */
import type { Ref } from "vue";
import type { UserProfile } from "../models";
import { defineStore } from "pinia";
import { keycloak } from "../service/auth";
import { ref } from "vue";

export const useAuthStore = defineStore("auth", () => {
  const isAuthenticated: Ref<Boolean> = ref(false);
  const user: Ref<any | void> = ref();
  const profile: Ref<UserProfile | null> = ref(null);
  const tokenUpdateInterval: Ref<number | null> = ref(null);
  const getProfile = async () => {
    const { data } = await fetchProfile();
    // console.log(data);
    profile.value = data;
    return data;
  };
  let key: string | undefined;
  const setupAuthListener = async () => {
    isAuthenticated.value = keycloak.authenticated ?? false;
    user.value = await keycloak.loadUserProfile();
    keycloak.onTokenExpired = () => {
      console.error("TOKEN EXPIRED");

      isAuthenticated.value = false;
      keycloak.login();
    };
    tokenUpdateInterval.value = window.setInterval(async () => {
      if (keycloak.authenticated) {
        isAuthenticated.value = true;

        // const key = keycloak.tokenParsed.sub;
        // profile.value = {
        //   name: keycloak.tokenParsed.name,
        //   email: keycloak.tokenParsed.email,
        //   access_level: keycloak.tokenParsed.access_level,
        // };
      }
      if ((keycloak.tokenParsed?.exp ?? 0) < Date.now() / 1000) {
        isAuthenticated.value = false;
        key = keycloak.tokenParsed?.sub;
        keycloak.login();
        return;
      }
      isAuthenticated.value = true;
      await keycloak.updateToken(20);
    }, 1000 * 3);
  };

  const updateProfile = async (data: any) => {
    const response = await updateMyProfile(data);
    return response;
  };

  const forceRefreshToken = async () => {
    await keycloak.updateToken(-1);
  };

  const logout = async () => {
    await keycloak.logout();
    tokenUpdateInterval.value && clearInterval(tokenUpdateInterval.value);
    // TODO: clear profile maybe?
  };

  const selectedOrganization = ref<string | null>(null);

  watch(selectedOrganization, (orgId) => {
    if (orgId) {
      localStorage.setItem("selectedOrganization", orgId);
    }
  });

  const localOrg = () => localStorage.getItem("selectedOrganization");
  return {
    setupAuthListener,
    isAuthenticated,
    profile,
    user,
    getProfile,
    updateProfile,
    forceRefreshToken,
    logout,
    key,
    selectedOrganization,
    localOrg,
  };
});
