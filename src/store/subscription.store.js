import { create } from "zustand";
import { getMySubscription, getPlans } from "../api/subscriptions.api";

const useSubscriptionStore = create((set) => ({
  mySubscription: null,
  plans: [],
  loading: false,

  fetchMySubscription: async () => {
    set({ loading: true });
    try {
      const res = await getMySubscription();
      set({ mySubscription: res.data });
    } catch (err) {
      set({ mySubscription: null });
    } finally {
      set({ loading: false });
    }
  },

  fetchPlans: async () => {
    set({ loading: true });
    try {
      const res = await getPlans();
        set({ plans: res.data });
        console.log(res.data);
    } finally {
      set({ loading: false });
    }
  },
}));

export default useSubscriptionStore;
