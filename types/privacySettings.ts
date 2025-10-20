export type PrivacySettings = {
    profile_view: string;
    follow: string;
    comments: string;
    likes_dislikes: string;
};

export const privacyLevelLabels: Record<string, string> = {
    friends: "Friends",
    network: "Connects",
    global: "Anyone",
};

export const privacyLevels = {
    all: ["friends", "network", "global"],
    limited: ["network", "global"],
};