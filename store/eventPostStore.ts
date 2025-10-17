import { create } from "zustand";

interface EventPostState {
    eventName: string,
    eventType: string,
    groupSize: number,
    groupComposition: "bros" | "gals" | "queers" | "crew"
    optOutDate: Date | undefined
    departureDate: Date | undefined
    destination: {
        address?: string,
        latitude: number,
        longitude: number,
    }
    setEventPostData: (data: Partial<Omit<EventPostState, "setEventPostData" | "resetEventPostData">>) => void;
    resetEventPostData: () => void;
}

const useEventPostStore = create<EventPostState>((set, get)=> ({
    eventName: "",
    eventType: "",
    groupSize: 2,
    groupComposition: "crew",
    optOutDate: undefined,
    departureDate: undefined,
    destination: {
        address: "",
        latitude: 0,
        longitude: 0,
    },

    setEventPostData: (data) => set((state) => ({ ...state, ...data })),
    resetEventPostData: ()=> set(()=> ({
        eventName: "",
        eventType: "",
        groupSize: 2,
        groupComposition: "crew",
        optOutDate: undefined,
        departureDate: undefined,
        destination: {
            address: "",
            latitude: 0,
            longitude: 0,
        }, 
    }))
}))

export default useEventPostStore;