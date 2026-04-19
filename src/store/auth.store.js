import { create } from "zustand";
import { me } from "../api/auth.api";

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  loading: true,

  // New fields for account info
  accountType: null, // "solo" or "organization"
  organizationName: null,
  organizationId: null,
  role: null, // "OWNER", "ADMIN", "MEMBER"

  initAuth: async () => {
    try {
      const res = await me();
      set({
        user: res.data,
        isAuthenticated: true,
        accountType: res.data.account_type || null,
        organizationName: res.data.organization_name || null,
        organizationId: res.data.organization_id || null,
        role: res.data.role || null,
      });
    } catch (err) {
      set({
        user: null,
        isAuthenticated: false,
        accountType: null,
        organizationName: null,
        organizationId: null,
        role: null,
      });
    } finally {
      set({ loading: false });
    }
  },

  setAuth: (user) =>
    set({
      user,
      isAuthenticated: true,
      accountType: user.account_type || null,
      organizationName: user.organization_name || null,
      organizationId: user.organization_id || null,
      role: user.role || null,
    }),

  clearAuth: () =>
    set({
      user: null,
      isAuthenticated: false,
      accountType: null,
      organizationName: null,
      organizationId: null,
      role: null,
    }),
}));

export default useAuthStore;
