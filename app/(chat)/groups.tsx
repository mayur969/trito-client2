import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import { router } from "expo-router";
import { getApi } from "@/services/ApiService";
import { apiEndpoints } from "@/constants/endPoints";
import useChatGroupStore, { ChatGroup } from "@/store/chatStore";
import useAuthStore from "@/store/authStore";
import { isValidUrl } from "@/utils/validations";
import SocketService from "@/services/SocketService";

const Groups = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const loggedInUser = useAuthStore((state) => state.userInfo?.username);
  const groups = useChatGroupStore((state) => state.groups);
  const setGroups = useChatGroupStore((state) => state.setGroups);
  const updateUnreadFlag = useChatGroupStore((state) => state.updateUnreadFlag);

  const fetchGroups = useCallback(async () => {
    try {
      const res = await getApi(apiEndpoints.chats.getChatGroups);
      const groups = res.data.chatGroups;
      setGroups(groups);
    } catch (err) {}
  }, [setGroups]);

  useEffect(() => {
    const socketService = SocketService.getInstance();
    const socket = socketService.getSocket();

    const handler = (data: any) => {
      updateUnreadFlag(data.chatGroupId, true);
    };

    if (socket) {
      socket.on("receiveMessage", handler);
    }

    return () => {
      if (socket) {
        socket.off("receiveMessage", handler);
      }
    };
  }, []);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const filteredGroups = groups.filter((group) => {
    let displayName;

    if (group.groupType === "one-one") {
      const otherUser = group.userIds.find(
        (user) => user.username !== loggedInUser
      );
      displayName = otherUser?.name || "";
    } else {
      displayName = group.groupName || "";
    }

    return displayName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const renderGroupItem = ({ item }: { item: ChatGroup }) => {
    const otherUser = item.userIds.find(
      (user) => user.username !== loggedInUser
    );

    const groupName =
      item.groupName ||
      (item.groupType === "one-one" ? otherUser?.name || "Unknown" : "");

    let groupIcon;
    if (item.groupType === "one-one") {
      const profileImg = otherUser?.profileImg;

      groupIcon =
        profileImg && isValidUrl(profileImg) ? (
          <Image
            source={{ uri: profileImg }}
            className="h-full w-full rounded-full"
            resizeMode="cover"
            style={{ aspectRatio: 1 }}
            onError={(e) =>
              console.log("Image loading error:", e.nativeEvent.error)
            }
          />
        ) : (
          <View className="h-full w-full items-center justify-center bg-yellow-100">
            <MaterialCommunityIcons name="account" size={24} color="#78350f" />
          </View>
        );
    } else {
      groupIcon = (
        <View className="h-full w-full items-center justify-center bg-yellow-100">
          <Ionicons name="people" size={24} color="#78350f" />
        </View>
      );
    }

    const goToChat = (chatId: string) => {
      router.push({
        pathname: "/(chat)/[chat]",
        params: { chat: chatId },
      });
    };
    return (
      <TouchableOpacity
        className="flex-row items-center p-4 border-b border-gray-100"
        onPress={() => {
          goToChat(item._id);
        }}
      >
        <View className="h-14 w-14 relative">
          <View className="absolute top-0 right-0 z-10">
            {item.unreadMsg && (
              <View className="h-3 w-3 rounded-full bg-green-500 border border-white" />
            )}
          </View>
          <View className="h-full w-full rounded-full overflow-hidden border border-yellow-200">
            {groupIcon}
          </View>
        </View>
        <View className="ml-3 flex-1">
          <Text className="font-poppinsSemiBold text-base text-black">
            {groupName}
          </Text>
          <Text className="font-poppins text-sm text-gray-500">
            {item.lastMessage?.senderUserName === loggedInUser ? "You: " : ""}
            {item.lastMessage?.text}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#64748b" />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-feather-beige">
      <View className="px-4 py-2">
        <View className="px-2 py-4 flex-row gap-4 items-center">
          <TouchableWithoutFeedback onPress={() => router.back()}>
            <Ionicons name="arrow-back-outline" size={32} color="black" />
          </TouchableWithoutFeedback>
          <Text className="text-2xl font-poppinsSemiBold text-gray-900">
            Chats
          </Text>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center bg-white rounded-full px-4 py-2 mb-4 shadow-xl">
          <Ionicons name="search" size={20} color="#64748b" />
          <TextInput
            className="flex-1 ml-2 font-poppins text-base"
            style={{ includeFontPadding: false }}
            placeholder="Search groups..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Groups List */}
        <FlatList
          data={filteredGroups}
          renderItem={renderGroupItem}
          keyExtractor={(item) => item._id}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-10">
              <Ionicons name="people-outline" size={48} color="#888" />
              <Text className="mt-4 text-gray-500 font-poppins text-center px-6">
                {searchQuery
                  ? "No groups found matching your search"
                  : "No chats yet. \nStart commmunicating with others."}
              </Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
};

export default Groups;
