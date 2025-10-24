

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface ChatUser {
    username: string;
    name: string;
    profile_img?: string;
}

export interface ChatGroup {
    id: string;
    members: ChatUser[];
    groupType: "one-one" | "event-group";
    groupName?: string;
    lastMessageText: string;
    lastMessageCreatedAt: string;
    lastMessageSenderUsername: string;
    unreadMsg?: boolean;
}


interface ChatGroupState {
    groups: ChatGroup[];
    setGroups: (groups: ChatGroup[]) => void;
    addGroup: (group: ChatGroup) => void;
    updateLastMessage: (
        groupId: string,
        text: string,
        createdAt: string,
        senderUsername: string
    ) => void;
    updateUnreadFlag: (groupId: string, unread: boolean) => void;
    clearGroups: () => void;
}

const sortByLastMessage = (groups: ChatGroup[]): ChatGroup[] =>
    [...groups].sort(
        (a, b) =>
            new Date(b.lastMessageCreatedAt).getTime() -
            new Date(a.lastMessageCreatedAt).getTime()
    );


const useChatGroupStore = create<ChatGroupState>()(
    persist(
        (set, get) => ({
            groups: [],

            setGroups: (newGroups) => {
                const existingGroups = get().groups;

                const updatedGroups = newGroups.map((newGroup) => {
                    const existing = existingGroups.find((g) => g.id === newGroup.id);
                    const unreadMsg = existing?.unreadMsg ?? false;
                    const isNewMessage  = existing && existing?.lastMessageCreatedAt !== newGroup.lastMessageCreatedAt;

                    return {
                        ...newGroup,
                        unreadMsg: unreadMsg || isNewMessage,
                    };
                });

                set({ groups: sortByLastMessage(updatedGroups) });
            },

            addGroup: (group) =>
                set((state) => {
                    const filtered = state.groups.filter((g) => g.id !== group.id);
                    return { groups: sortByLastMessage([group, ...filtered]) };
                }),

            updateLastMessage: (groupId, text, createdAt, senderUsername) =>
                set((state) => {
                    const updatedGroups = state.groups.map((group) =>
                        group.id === groupId ? {
                            ...group, lastMessageText: text,
                            lastMessageCreatedAt: createdAt,
                            lastMessageSenderUsername: senderUsername,
                            unreadMsg: true,
                        } : group
                    );
                    return { groups: sortByLastMessage(updatedGroups) };
                }),

            updateUnreadFlag: (groupId, unread) =>
                set((state) => ({
                    groups: state.groups.map((group) =>
                        group.id === groupId ? { ...group, unreadMsg: unread } : group
                    ),
                })),

            clearGroups: () => set({ groups: [] }),
        }),
        {
            name: "chat-groups", // Storage key
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);

export default useChatGroupStore;
