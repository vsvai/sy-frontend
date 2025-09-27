import { defineStore } from "pinia";

export const useErrorStore = defineStore("error", () => {
  const errors = ref([]);

  const getErrors = () => {
    return errors;
  };

  const setErrors = (error: any) => {
    errors.value.push(error);
  };

  const removeError = (errorTitle: any) => {
    errors.value = errors.value.filter((error) => error.title !== errorTitle);
  };
  return {
    errors,
    setErrors,
    getErrors,
    removeError,
  };
});
