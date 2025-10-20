

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface ChatUser {
    username: string;
    name: string;
    profileImg?: string;
}

export interface LastMessage {
    id: string;
    text: string;
    createdAt: string;
    senderUserName: string;
}

export interface ChatGroup {
    id: string;
    userIds: ChatUser[];
    groupType: "one-one";
    groupName?: string;
    lastMessage?: LastMessage;
    unreadMsg?: boolean;
}


interface ChatGroupState {
    groups: ChatGroup[];
    setGroups: (groups: ChatGroup[]) => void;
    addGroup: (group: ChatGroup) => void;
    updateLastMessage: (groupId: string, message: ChatGroup["lastMessage"]) => void;
    updateUnreadFlag: (groupId: string, unread: boolean) => void;
    clearGroups: () => void;
}

const sortByLastMessage = (groups: ChatGroup[]): ChatGroup[] => {
    return [...groups].sort((a, b) => {
        const aDate = a.lastMessage?.createdAt ? new Date(a.lastMessage.createdAt).getTime() : 0;
        const bDate = b.lastMessage?.createdAt ? new Date(b.lastMessage.createdAt).getTime() : 0;
        return bDate - aDate;
    });
};

const useChatGroupStore = create<ChatGroupState>()(
    persist(
        (set, get) => ({
            groups: [],

            setGroups: (newGroups) => {
                const existingGroups = get().groups;

                const updatedGroups = newGroups.map((newGroup) => {
                    const existing = existingGroups.find((g) => g.id === newGroup.id);
                    const isUnread =
                        existing?.lastMessage?.id !== newGroup.lastMessage?.id;

                    return {
                        ...newGroup,
                        unreadMsg: isUnread || false,
                    };
                });

                set({ groups: sortByLastMessage(updatedGroups) });
            },

            addGroup: (group) =>
                set((state) => {
                    const filtered = state.groups.filter((g) => g.id !== group.id);
                    return { groups: sortByLastMessage([group, ...filtered]) };
                }),

            updateLastMessage: (groupId, message) =>
                set((state) => {
                    const updatedGroups = state.groups.map((group) =>
                        group.id === groupId ? { ...group, lastMessage: message } : group
                    );
                    return { groups: sortByLastMessage(updatedGroups) };
                }),

            updateUnreadFlag: (groupId, unread) =>
                set((state) => {
                    const updatedGroups = state.groups.map((group) =>
                        group.id === groupId ? { ...group, unreadMsg: unread } : group
                    );
                    return { groups: updatedGroups };
                }),

            clearGroups: () => set({ groups: [] }),
        }),
        {
            name: "chat-groups", // Storage key
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);

export default useChatGroupStore;
