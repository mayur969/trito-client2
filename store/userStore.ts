import { create } from "zustand";

interface UserState {
    name: string,
    username: string,
    gender: string,
    email: string,
    phone: string,
    dob: Date | null,
    profileImg: string | null,
    bio: string;
    posts: number;
    friends: number;
    followers: number;
    following: number;
    // badges: BadgeType[]; // You can define and uncomment this when needed

    setUserData: (data: Partial<Omit<UserState, "setUserData" | "resetUserData">>) => void;
    resetUserData: () => void;
}

const useUserStore = create<UserState>((set) => ({
    name: "",
    username: "",
    gender: "",
    dob: null,
    email: "",
    phone: "",
    profileImg: null,
    bio: "",
    posts: 0,
    friends: 0,
    followers: 0,
    following: 0,
    // badges: ,

    setUserData: (data) => set((state) => ({ ...state, ...data })),
    resetUserData: () =>
        set(() => ({
            name: "",
            username: "",
            gender: "",
            dob: null,
            profileImg: null,
            bio: "",
            posts: 0,
            friends: 0,
            followers: 0,
            following: 0,
            // badges: [],
        })),
}))

export default useUserStore;