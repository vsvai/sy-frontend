import Keycloak from "keycloak-js";

const initOptions = {
  url: import.meta.env.VITE_KEYCLOAK_BASE_URL,
  realm: import.meta.env.VITE_KEYCLOAK_REALM,
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
  onLoad: "login-required",
};

export const keycloak = new Keycloak({ ...initOptions });

export const getAuthToken = () => keycloak.token;

export const userId = () => keycloak.tokenParsed?.sub;
