import { create } from "zustand";
import { apiClient } from "../lib/api";

type SessionState = {
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

export const useSessionStore = create<SessionState>((set) => ({
  token: localStorage.getItem("admin_jwt"),
  loading: false,
  login: async (email, password) => {
    set({ loading: true });
    try {
      const response = await apiClient.post<{ accessToken: string }>("/auth/login", { email, password });
      localStorage.setItem("admin_jwt", response.data.accessToken);
      set({ token: response.data.accessToken, loading: false });
    } catch {
      set({ loading: false });
      throw new Error("Login failed");
    }
  },
  logout: () => {
    localStorage.removeItem("admin_jwt");
    set({ token: null });
  },
}));
