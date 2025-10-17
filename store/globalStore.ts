import { create } from "zustand"
import AsyncStorage from "@react-native-async-storage/async-storage";
import { persist, createJSONStorage } from "zustand/middleware";

interface GlobalState {
    location: {
        lat: number,
        lon: number,
    } | null,


    setGlobalState: (data: Partial<Omit<GlobalState, "setGlobalState" | "resetGlobalState">>) => void;
    // resetGlobalState: () => void;
}

const useGlobalStore = create<GlobalState>()(
    persist(
        (set) => ({
            location: null,

            setGlobalState: (data) => set((state) => ({ ...state, ...data })),
        }),
        {
            name: "global-storage", 
            storage: createJSONStorage(() => AsyncStorage),
        }

    )
);

export default useGlobalStore;