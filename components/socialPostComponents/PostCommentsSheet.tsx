import { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TouchableWithoutFeedback,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { deleteApi, getApi, postApi } from "@/services/ApiService";
import { apiEndpoints } from "@/constants/endPoints";
import { isValidUrl } from "@/utils/validations";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
} from "react-native-reanimated";
import useAuthStore from "@/store/authStore";
import Feather from "@expo/vector-icons/Feather";

interface User {
  name: string;
  username: string;
  profileImg: URL | null;
}

interface Comment {
  id: string;
  content: string;
  user: User;
  createdAt: string;
}

interface ApiResponse {
  comments: Comment[];
  hasMore: boolean;
  nextCursor?: string;
}

interface PostCommentsSheetProps {
  postId: string;
  isVisible: boolean;
  onClose?: () => void;
}

const EmptyComponent = () => (
  <View className="flex-1 items-center justify-center py-8">
    <Text className="font-poppins text-gray-500 text-center">
      No comments yet.\nBe the first to comment!
    </Text>
  </View>
);

const FooterLoader = ({ visible }: { visible: boolean }) => {
  if (!visible) return null;
  return (
    <View className="py-4">
      <ActivityIndicator size="small" color="#666" />
    </View>
  );
};

const PostCommentsSheet = ({
  postId,
  isVisible,
  onClose,
}: PostCommentsSheetProps) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [cursorPoint, setCursorPoint] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");
  const translateY = useSharedValue(1000);
  const isLoadingRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentUser = useAuthStore((state) => state.userInfo);

  const fetchComments = useCallback(
    async () => {
      if (isLoadingRef.current || !hasMore) return;
      if (cursorPoint == null && comments.length > 0) return;

      
      try {
        isLoadingRef.current = true;

        if (cursorPoint === null) {
          setInitialLoading(true);
        } else {
          setLoadingMore(true);
        }

        const endpoint = apiEndpoints.socialPost.getPostComments.replace(
          "{socialPostId}",
          postId
        );

        const response = await getApi<ApiResponse>(endpoint, null, {
          cursor: cursorPoint,
        });

        if (response.data) {
          // const newComments = response.data.comments || [];
          const { comments: newComments, hasMore, nextCursor } = response.data;

          if (cursorPoint === null) {
            setComments(newComments);
          } else {
            setComments((prev) => [...prev, ...newComments]);
          }

          setHasMore(hasMore);
          setCursorPoint(nextCursor || null);
        }
      } catch (error) {
        console.error("Error fetching comments:", error);
        setHasMore(false);
      } finally {
        setInitialLoading(false);
        setLoadingMore(false);
        isLoadingRef.current = false;
      }
    },
    [postId, hasMore, cursorPoint, comments.length]
  );

  const handleLoadMore = useCallback(() => {
    if (loadingMore || !hasMore || isLoadingRef.current) return;
    fetchComments();
  }, [loadingMore, hasMore, fetchComments]);

  const debouncedLoadMore = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      handleLoadMore();
    }, 300);
  }, [handleLoadMore]);

  useEffect(() => {
    if (isVisible) {
      translateY.value = withSpring(0, {
        damping: 20,
        stiffness: 90,
        mass: 1,
      });
      fetchComments()
    } else {
      translateY.value = withTiming(1000, {
        duration: 300,
      });
      setComments([]);
      setCursorPoint(null);
      setHasMore(true);
      setLoadingMore(false);
      setNewComment("");
      isLoadingRef.current = false;
    }
  }, [isVisible, fetchComments]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  // useEffect(() => {
  //   if (isVisible) {
  //     setCursorPoint(null);
  //     setHasMore(true);
  //     fetchComments();
  //   }
  // }, [postId, isVisible, fetchComments]);

  const handlePostComment = async () => {
    if (!newComment.trim()) return;

    try {
      const endpoint = apiEndpoints.socialPost.postComment.replace(
        "{socialPostId}",
        postId
      );

      await postApi(endpoint, { content: newComment });
      setNewComment("");
      fetchComments();
    } catch (error) {
      Alert.alert("Error", "Failed to post comment");
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    Alert.alert(
      "Delete Comment",
      "Are you sure you want to delete this comment?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const endpoint = apiEndpoints.socialPost.deleteComment.replace(
                "{commentId}",
                commentId
              );

              await deleteApi(endpoint, {});
              fetchComments();
            } catch (error) {
              Alert.alert("Error", "Failed to delete comment");
            }
          },
        },
      ]
    );
  };

  const renderComment = useCallback(
    ({ item }: { item: Comment }) => {
      const isCurrentUser = currentUser?.username === item.user.username;

      return (
        <View className="px-6 py-3">
          <View className="flex-row items-start">
            <TouchableOpacity
              onPress={() => {
                onClose?.();
                router.push(`/userProfile/${item.user.username}`);
              }}
              className="h-12 w-12 bg-yellow-50 border border-yellow-warm rounded-full overflow-hidden flex items-center justify-center"
            >
              {item.user.profileImg &&
              isValidUrl(item.user.profileImg.toString()) ? (
                <Image
                  source={{ uri: item.user.profileImg.toString() }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <MaterialCommunityIcons name="account" size={32} color="#888" />
              )}
            </TouchableOpacity>
            <View className="ml-3 flex-1">
              <Text className="font-poppins text-xs text-gray-500">
                @{item.user.username}
              </Text>
              <Text className="font-poppins text-base mt-1">
                {item.content}
              </Text>
              {isCurrentUser && (
                <TouchableOpacity
                  onPress={() => handleDeleteComment(item.id)}
                  className="mt-1"
                >
                  <Text className="text-gray-400 font-poppins text-sm">
                    Delete
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      );
    },
    [currentUser]
  );

  const keyExtractor = useCallback((item: Comment) => item.id, []);

  const isEmptyList = comments.length === 0;

    if (initialLoading) {
    return (
      <Modal visible={isVisible} transparent animationType="none" onRequestClose={onClose}>
        <View className="flex-1 bg-black/40">
          <TouchableWithoutFeedback onPress={onClose}>
            <View className="flex-1" />
          </TouchableWithoutFeedback>
          <Animated.View style={[animatedStyle]} className="bg-white rounded-t-3xl h-[80%]">
            <View className="px-6 py-4 border-b border-gray-200 flex-row justify-between items-center">
              <Text className="text-xl font-poppinsSemiBold text-gray-900">Comments</Text>
              <TouchableOpacity onPress={onClose} className="p-2 -mr-2">
                <MaterialCommunityIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <View className="flex-1 justify-center items-center">
              <ActivityIndicator size="large" color="#666" />
              <Text className="mt-4 text-gray-500 font-poppins">
                Loading comments...
              </Text>
            </View>
          </Animated.View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <View className="flex-1 bg-black/40">
          <TouchableWithoutFeedback onPress={onClose}>
            <View className="flex-1" />
          </TouchableWithoutFeedback>
          <Animated.View
            style={[animatedStyle]}
            className="bg-white rounded-t-3xl h-[80%]"
          >
            <View className="px-6 py-4 border-b border-gray-200 flex-row justify-between items-center">
              <Text className="text-xl font-poppinsSemiBold text-gray-900">
                Comments
              </Text>
              <TouchableOpacity onPress={onClose} className="p-2 -mr-2">
                <MaterialCommunityIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <FlatList
              data={comments}
              renderItem={renderComment}
              keyExtractor={keyExtractor}
              onEndReached={debouncedLoadMore}
              onEndReachedThreshold={0.5}
              contentContainerStyle={{
                flexGrow: 1,
                ...(isEmptyList ? { justifyContent: "center" } : {}),
              }}
              ListEmptyComponent={!loading ? <EmptyComponent /> : null}
              ListFooterComponent={<FooterLoader visible={loadingMore} />}
              removeClippedSubviews={true}
              windowSize={10}
              maxToRenderPerBatch={10}
              updateCellsBatchingPeriod={50}
            />

            <View className="px-6 py-4 border-t border-gray-200">
              <View className="flex-row items-center">
                <TextInput
                  value={newComment}
                  onChangeText={setNewComment}
                  placeholder="Add a comment..."
                  className="flex-1 border border-gray-200 rounded-lg p-2 mr-2 font-poppins"
                  multiline
                  maxLength={150}
                  textAlignVertical="top"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={{
                    includeFontPadding: false,
                  }}
                />
                <TouchableOpacity
                  onPress={handlePostComment}
                  disabled={!newComment.trim()}
                  className={`px-4 py-2 rounded-lg ${
                    newComment.trim() ? "bg-yellow-medium" : "bg-gray-300"
                  }`}
                >
                  <Feather
                    name="send"
                    size={24}
                    color={newComment.trim() ? "#FFFEFA" : "#666"}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default PostCommentsSheet;
