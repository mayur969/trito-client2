import { create } from "zustand";

export interface MediaFile {
    uri: string;
    type: string;
    name: string;
    size?: number;
    height?: number;
    width?: number;
    duration?: number | undefined;
}

interface PostState {
    files: MediaFile[];
    caption: string;
    setFiles: (data: MediaFile[]) => void;
    setCaption: (caption: string) => void;
    removeFileAtIndex: (index: number) => void;
    resetData: () => void;
}


const MAX_CAPTION_LENGTH = 150;
const ALLOWED_CAPTION_REGEX = /^[\p{L}\p{N}\p{P}\p{Z}\p{Emoji}\n\r\t]*$/u;


const useSocialPostStore = create<PostState>((set) => ({
    files: [],
    caption: "",

    setFiles: (data: MediaFile[]) => {
        set((state: PostState) => ({ files: [...state.files, ...data] }))
    },

    setCaption: (caption: string) => {
        if (
            caption.length <= MAX_CAPTION_LENGTH &&
            ALLOWED_CAPTION_REGEX.test(caption)
        ) {
            set({ caption });
        }
    },

    removeFileAtIndex: (index: number) => {
        set((state) => ({
            files: state.files.filter((_, i) => i !== index),
        }));
    },

    resetData: () => {
        set({ files: [], caption: "" });
    },
}))

export default useSocialPostStore;


interface IUser {
    username: string;
    name: string;
    profileImg?: string;
}

interface IFile {
    key: string;
    type: string;
    uri: string;
}

interface ISocialPostEdit {
    _id: string;
    files: IFile[];
    caption: string;
    userId: IUser;
    setId: (id: string) => void;
    setCaption: (caption: string) => void;
    setFiles: (data: IFile[]) => void;
    setUserId: (user: IUser) => void;
    reset: () => void;
}

export const useSocialPostEditStore = create<ISocialPostEdit>((set) => ({
    _id: "",
    files: [],
    caption: "",
    userId: {
        username: "",
        name: "",
        profileImg: "",
    },
    setId: (id) => set({ _id: id }),
    setCaption: (caption: string) => {
        if (
            caption.length <= MAX_CAPTION_LENGTH &&
            ALLOWED_CAPTION_REGEX.test(caption)
        ) {
            set({ caption });
        }
    },
    setFiles: (files) => set({ files }),
    setUserId: (user) => set({ userId: user }),
    reset: () =>
        set({
            _id: "",
            files: [],
            caption: "",
            userId: { username: "", name: "", profileImg: "" },
        }),
}));
