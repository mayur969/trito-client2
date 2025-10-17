import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { persist, createJSONStorage } from "zustand/middleware";

type SignUpMethod = "email" | "phone" | "google" | "apple";

interface UserInfo {
  username: string,
  name: string,
  email?: string,
  phone?: string
  gender: string,
}
interface AuthState {
  countryCode: string;
  signUpMethod: SignUpMethod;
  signUpInput: { email?: string; phone?: string };
  isLoggedIn: boolean;
  userInfo: UserInfo | null;
  setCountryCode: (code: string) => void;
  setSignUpInput: (name: "phone" | "email", value: string) => void;
  setSignUpMethod: (method: SignUpMethod) => void;
  setIsLoggedIn: (loggedIn: boolean) => void;
  setUserInfo: (user: UserInfo) => void;
  logout: () => void;
}

const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      countryCode: "",
      signUpInput: {
        email: undefined,
        phone: undefined,
      },
      signUpMethod: "phone",
      isLoggedIn: false,
      userInfo: null,
      setCountryCode: (code) => set({ countryCode: code }),
      setSignUpInput: (name, value) =>
        set((prev) => {
          return {
            signUpInput: {
              ...prev.signUpInput,
              [name]: value,
            },
          };
        }),
      setSignUpMethod: (method) => set({ signUpMethod: method }),
      setIsLoggedIn: (loggedIn) =>
        set({ isLoggedIn: loggedIn }),
      setUserInfo: (user: UserInfo) => set({ userInfo: user }),
      logout: async () => {
        set({
          userInfo: null,
          isLoggedIn: false,
          countryCode: "",
          signUpInput: { email: undefined, phone: undefined },
          signUpMethod: "phone",
        });

        await AsyncStorage.removeItem("auth-storage");
      }

    }),
    {
      name: "auth-storage", // unique key
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isLoggedIn: state.isLoggedIn,
        userInfo: state.userInfo,
      }),
    }
  )
);

export default useAuthStore;
