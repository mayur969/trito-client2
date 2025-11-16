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
import Feather from "@expo/vector-icons/Feather";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useCallback, useEffect, useRef, useState } from "react";
import { getApi, postApi, ApiError } from "@/services/ApiService";
import { apiEndpoints } from "@/constants/endPoints";
import useChatGroupStore, { ChatUser } from "@/store/chatStore";
import useAuthStore from "@/store/authStore";
import Toast from "react-native-toast-message";
import { isValidUrl } from "@/utils/validations";
import WebSocketService from "@/services/WebSocketService";

interface Message {
  id: string;
  message_text: string;
  created_at: string;
  sender_username: string;
  replyTo?: string;
}

const Chat = () => {
  const chatId = useLocalSearchParams().chat as string;
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);
  const [users, setUsers] = useState<Map<string, ChatUser> | null>(null);
  const loggedInUser = useAuthStore((state) => state.userInfo?.username);
  const groups = useChatGroupStore((state) => state.groups);
  const [loadingMore, setLoadingMore] = useState(false);
  const updateUnreadFlag = useChatGroupStore((state) => state.updateUnreadFlag);
  const updateLastMessage = useChatGroupStore(
    (state) => state.updateLastMessage
  );
  const isLoadingRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const currentGroup = groups.find((group) => group.id === chatId);
  const otherUser = currentGroup?.members.find(
    (user) => user.username !== loggedInUser
  );
  const otherUserProfileImg = otherUser?.profile_img;

  useEffect(() => {
    if (currentGroup?.members) {
      const userMap = new Map<string, ChatUser>();
      currentGroup.members.forEach((user) => {
        userMap.set(user.username, user);
      });
      setUsers(userMap);
    } else {
      setUsers(null);
    }
  }, [currentGroup]);

  useEffect(() => {
    return () => {
      updateUnreadFlag(chatId, false);
    };
  }, []);

  // Setup socket listeners for this chat
  useEffect(() => {
    const wsService = WebSocketService.getInstance();

    // Join the chat room when component mounts
    wsService.joinRoom(chatId);

    // Handler for incoming messages
    const handleIncoming = (data: any) => {
      // Only process messages for this chat
      const messageData = data.data;
      if (data.room === chatId && data.topic === "receiveMessage") {
        const message: Message = {
          id: messageData.id || Date.now().toString(),
          message_text: messageData.text,
          created_at: messageData.createdAt || new Date().toISOString(),
          sender_username: messageData.senderUsername,
          // replyTo: messageData
        };

        updateLastMessage(
          chatId,
          message.message_text,
          message.created_at,
          message.sender_username
        );
        setMessages((prev) => [message, ...prev]);
      }

      // Mark unread for this chat
      if (data.room === chatId) {
        updateUnreadFlag(chatId, true);
      }
    };

    // Subscribe to all WebSocket messages
    wsService.on("message", handleIncoming);

    return () => {
      // Leave the room and clean up listener when component unmounts or chatId changes
      wsService.leaveRoom(chatId);
      wsService.off("message", handleIncoming);
    };
  }, [chatId]);

  const fetchMessages = useCallback(async () => {
    if (isLoadingRef.current || !hasMore) return;
    const messagesLength = messages?.length || 0;
    if (cursor === null && messagesLength > 0) return;

    try {
      isLoadingRef.current = true;
      setLoadingMore(true);

      const url = apiEndpoints.chats.getChats.replace("{chatGroupId}", chatId);

      const res = await getApi(url, null, { cursor });

      if (res.data) {
        const { chats: newMessages, hasMore, nextCursor } = res.data;

        setHasMore(hasMore);
        setCursor(nextCursor || null);

        if (cursor === null) {
          setMessages(newMessages);
        } else {
          setMessages((prev) => [...prev, ...newMessages]);
        }
      } else {
        setHasMore(false);
      }
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Failed to load messages",
        position: "top",
      });
      setHasMore(false);
    } finally {
      setLoadingMore(false);
      isLoadingRef.current = false;
    }
  }, [chatId, cursor, hasMore, messages]);

  useEffect(() => {
    const authState = useAuthStore.getState();
    if (authState.isLoggedIn && authState.userInfo) {
      fetchMessages();
    }
  }, [fetchMessages]);

  const handleLoadMore = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      if (isLoadingRef.current || !hasMore || loadingMore) return;
      fetchMessages();
    }, 300);
  }, [fetchMessages, hasMore, loadingMore]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    try {
      const res = await postApi(apiEndpoints.chats.postMessage, {
        chatGroupId: chatId,
        text: inputText.trim(),
      });
      const message = res.data.messageData;

      setMessages((prev) => [message, ...prev]);

      updateLastMessage(
        chatId,
        message.message_text,
        message.created_at,
        message.sender_username
      );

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
    const isOwnMessage = item.sender_username === loggedInUser;
    const imgUrl = users?.get(item.sender_username)?.profile_img;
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
            {item.message_text}
          </Text>
          <Text
            className={`font-poppins text-xs ${
              isOwnMessage ? "text-feather-beige" : "text-gray-500"
            }`}
          >
            {new Date(item.created_at).toLocaleTimeString([], {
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
          keyExtractor={(item) => item.id}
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
