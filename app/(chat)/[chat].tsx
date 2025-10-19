import {
  View,
  Text,
  Image,
  TextInput,
  FlatList,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import { getApi, postApi } from "@/services/ApiService";
import { apiEndpoints } from "@/constants/endPoints";
import useChatGroupStore, { ChatUser } from "@/store/chatStore";
import useAuthStore from "@/store/authStore";
import Toast from "react-native-toast-message";
import { isValidUrl } from "@/utils/validations";
import SocketService from "@/services/SocketService";

interface Message {
  _id: string;
  text: string;
  createdAt: string;
  senderUserName: string;
  replyTo?: string;
}

const Chat = () => {
  const chatId = useLocalSearchParams().chat as string;
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [users, setUsers] = useState<Map<string, ChatUser> | null>(null);
  const loggedInUser = useAuthStore((state) => state.userInfo?.username);
  const groups = useChatGroupStore((state) => state.groups);
  const updateUnreadFlag = useChatGroupStore((state) => state.updateUnreadFlag);
  const updateLastMessage = useChatGroupStore((state) => state.updateLastMessage);

  const currentGroup = groups.find((group) => group._id === chatId);
  const otherUser = currentGroup?.userIds.find(
    (user) => user.username !== loggedInUser
  );
  const otherUserProfileImg = otherUser?.profileImg;

  useEffect(() => {
    if (currentGroup?.userIds) {
      const userMap = new Map<string, ChatUser>();
      currentGroup.userIds.forEach((user) => {
        userMap.set(user.username, user);
      });
      setUsers(userMap);
    } else {
      setUsers(null);
    }
  }, [currentGroup]);
  
  useEffect(()=> {
    return ()=> {
      updateUnreadFlag(chatId, false);
    }
  }, [])

  // Setup socket listeners for this chat
  useEffect(() => {
    const socketService = SocketService.getInstance();
    const socket = socketService.getSocket();

    if (socket) {
      // Join room when component mounts
      socketService.joinRoom(chatId);

      // Listen for messages in this chat
      socket.on("receiveMessage", (data) => {

        if (data.chatGroupId === chatId) {
          const message = {
            _id: data._id,
            text: data.text,
            createdAt: data.createdAt,
            senderUserName: data.senderUserName,
          };

          updateLastMessage(chatId, message);
          setMessages((prev) => [message, ...prev]);
        }
        updateUnreadFlag(data.chatGroupId, true);
      });
    }
  }, [chatId]);

  const fetchMessages = useCallback(
    async (pageNum: number) => {
      try {
        setIsLoading(true);
        const url = apiEndpoints.chats.getChats.replace("{chatGroupId}", chatId);
        const res = await getApi(url, null, { page: pageNum });
        const newMessages = res.data.chats;
        setHasMore(res.data.hasMore);

        if (pageNum === 1) {
          setMessages(newMessages);
        } else {
          setMessages((prev) => [...prev, ...newMessages]);
        }
      } catch (err) {
        Toast.show({
          type: "error",
          text1: "Failed to load messages",
          position: "top",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [chatId]
  );

  useEffect(() => {
    fetchMessages(1);
  }, [fetchMessages]);

  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      setPage((prev) => prev + 1);
      fetchMessages(page + 1);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;

    try {
      const res = await postApi(apiEndpoints.chats.postMessage, {
        chatGroupId: chatId,
        text: inputText.trim(),
      });

      setInputText("");
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: err.data?.message || "Failed to send message",
        position: "top",
      });
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwnMessage = item.senderUserName === loggedInUser;
    const imgUrl = users?.get(item.senderUserName)?.profileImg;
    const profileImg =
      imgUrl && isValidUrl(imgUrl) ? (
        <Image
          source={{ uri: imgUrl }}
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

    return (
      <View
        className={`flex-row ${
          isOwnMessage ? "justify-end" : "justify-start"
        } mb-2 items-end gap-2`}
      >
        {!isOwnMessage && (
          <View className="h-10 w-10 rounded-full overflow-hidden border border-yellow-200">
            {profileImg}
          </View>
        )}
        <View
          className={`max-w-[80%] rounded-2xl px-4 py-2 ${
            isOwnMessage ? "bg-yellow-warm" : "bg-gray-100"
          }`}
        >
          <Text
            className={`font-poppins text-lg ${
              isOwnMessage ? "text-feather-beige" : "text-gray-900"
            }`}
            style={{ includeFontPadding: false }}
          >
            {item.text}
          </Text>
          <Text
            className={`font-poppins text-xs ${
              isOwnMessage ? "text-feather-beige" : "text-gray-500"
            }`}
          >
            {new Date(item.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
        {isOwnMessage && (
          <View className="h-10 w-10 rounded-full overflow-hidden border border-yellow-200">
            {profileImg}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-feather-beige">
      {/* Header */}
      <View className="flex-row items-center p-4 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <View className="flex-1 flex-row items-center gap-2">
          <View className="h-12 w-12 rounded-full items-center overflow-hidden border border-yellow-200">
            {currentGroup?.groupType === "one-one" ? (
              otherUserProfileImg && isValidUrl(otherUserProfileImg) ? (
                <Image
                  source={{ uri: otherUserProfileImg }}
                  className="h-full w-full rounded-full"
                  resizeMode="cover"
                  style={{ aspectRatio: 1 }}
                  onError={(e) =>
                    console.log("Image loading error:", e.nativeEvent.error)
                  }
                />
              ) : (
                <View className="h-full w-full items-center justify-center bg-yellow-100">
                  <MaterialCommunityIcons
                    name="account"
                    size={24}
                    color="#78350f"
                  />
                </View>
              )
            ) : (
              <View className="h-full w-full items-center justify-center bg-yellow-100">
                <Ionicons name="people" size={24} color="#78350f" />
              </View>
            )}
          </View>
          <Text
            className="font-poppinsSemiBold text-lg text-gray-900"
            style={{ includeFontPadding: false }}
          >
            {currentGroup?.groupType === "one-one"
              ? otherUser?.name || "Unknown"
              : currentGroup?.groupName || "Group Chat"}
          </Text>
        </View>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
        className="border-t border-gray-200 bg-white p-4 flex-1"
      >
        {/* Messages List */}
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item._id}
          inverted
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-10">
              <Text className="text-gray-500 font-poppins text-center">
                No messages yet. Start the conversation!
              </Text>
            </View>
          }
          style={{ flex: 1 }}
        />

        {/* Input Area */}

        <View className="flex-row items-end mb-2">
          <TextInput
            className="flex-1 font-poppins text-base bg-gray-100 rounded-3xl px-4 py-3 mr-2 max-h-32"
            placeholder="Type a message..."
            value={inputText}
            onChangeText={setInputText}
            multiline
            scrollEnabled
            style={{ includeFontPadding: false, textAlignVertical: "top" }}
            maxLength={500}
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!inputText.trim()}
            className={` pl-3 pr-4 py-2 rounded-full ${
              inputText.trim() ? "bg-yellow-warm" : "bg-gray-200"
            }`}
          >
            <Feather
              name="send"
              size={24}
              color={inputText.trim() ? "#FFFEFA" : "#666"}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Chat;
