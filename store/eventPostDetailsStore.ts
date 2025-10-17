import { create } from "zustand";

interface Location {
  address?: string;
  latitude: number;
  longitude: number;
}

interface User {
  name: string;
  username: string;
  profileImg: string;
}

interface EventPostState {
  status?: string;
  editAllowed: boolean;
  id: string,
  eventName: string;
  eventType: string;
  groupSize: number;
  groupComposition?: "bros" | "gals" | "queers" | "crew" | undefined;
  optOutDate: Date;
  departureDate: Date;
  destination: Location;
  hostUser: User;
  members: User[];
  eventPostDetails: {
    meetingPoint?: Location;
    transportMode: string[];
    eventPlan?: string;
    returnDate?: Date;
  };
  chatGroup: string;

  setEventPostDetailsData: (
    data: Partial<Omit<EventPostState, "setEventPostDetailsData" | "resetEventPostDetailsData">>
  ) => void;
  resetEventPostDetailsData: () => void;
}

const defaultState: Omit<EventPostState, "setEventPostDetailsData" | "resetEventPostDetailsData"> = {
  status: undefined,
  editAllowed: false,
  id: "",
  eventName: "",
  eventType: "",
  groupSize: 2,
  groupComposition: undefined,
  optOutDate: new Date(),
  departureDate: new Date(),
  destination: {
    address: "",
    latitude: 0,
    longitude: 0,
  },
  hostUser: {
    name: "",
    profileImg: "",
    username: "",
  },
  members: [],
  eventPostDetails: {
    meetingPoint: undefined,
    transportMode: [""],
    eventPlan: undefined,
    returnDate: undefined,
  },
  chatGroup:""
};

const useEventPostDetailsStore = create<EventPostState>((set) => ({
  ...defaultState,

  setEventPostDetailsData: (data) => {
    set((state) => ({ ...state, ...data }));
  },

  resetEventPostDetailsData: () => {
    set({ ...defaultState });
  },
}));

export default useEventPostDetailsStore;
