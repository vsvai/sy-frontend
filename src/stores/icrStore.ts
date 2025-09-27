import { acceptHMRUpdate, defineStore } from "pinia";
import { fetchIcr } from "../service/api";
import type { Icr } from "~/models";

export const useIcrStore = defineStore("icr", () => {
  /**
   * Current name of the robot.
   */
  const icrs = ref<Icr[]>([]);

  /**
   * Changes the current robot of the robot and saves the one that was used
   * before.
   *
   * @param robot - new robot to set
   */
  const addNewIcr = (data: Icr) => {
    icrs.value.push(data);
    return true;
  };

  const getIcrs = () => {
    return icrs.value;
  };
  const setIcrs = (icrsData: Icr[]) => {
    icrs.value = icrsData;
  };

  const getIcr = async (id: string) => {
    if (icrs.value.find((bot) => bot.id === id) !== undefined) {
      return icrs.value.find((bot) => bot.id === id);
    }

    const response = await fetchIcr(id);
    icrs.value.push(response.data);
    return response.data;
  };

  return {
    icrs,
    addNewIcr,
    getIcrs,
    getIcr,
  };
});

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useIcrStore, import.meta.hot));
