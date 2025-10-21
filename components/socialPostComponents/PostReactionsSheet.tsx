import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { getApi } from "@/services/ApiService";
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

interface User {
  name: string;
  username: string;
  profileImg: URL | null;
}

interface ApiResponse {
  users: User[];
  hasMore: boolean;
  nextCursor?: string | null;
}

interface PostReactionsSheetProps {
  postId: string;
  reactionType: "like" | "dislike";
  isVisible: boolean;
  onClose?: () => void;
}

const EmptyComponent = ({ reactionType }: { reactionType: string }) => (
  <View className="flex-1 items-center justify-center py-8">
    <Text className="font-poppins text-gray-500 text-center">
      {reactionType === "like"
        ? "No likes yet.\nBe the first to like this post!"
        : "No dislikes yet."}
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

const PostReactionsSheet: React.FC<PostReactionsSheetProps> = ({
  postId,
  reactionType,
  isVisible,
  onClose,
}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [cursorPoint, setCursorPoint] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const isLoadingRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const translateY = useSharedValue(1000);

  const fetchUsers = useCallback(
    async () => {
       if (isLoadingRef.current || !hasMore) return;

      if (cursorPoint === null && users.length > 0) return;

      try {
        isLoadingRef.current = true;
       
        if (cursorPoint === null) {
          setInitialLoading(true);
        } else {
          setLoadingMore(true);
        }

        const endpoint = apiEndpoints.socialPost.getReactedUsersForPost.replace(
          "{socialPostId}",
          postId
        );

        const response = await getApi<ApiResponse>(endpoint, null, {
          type: reactionType,
          cursor: cursorPoint,
        });

        if (response?.data) {

          const {
            users: newUsers,
            hasMore,
            nextCursor,
          } = response.data;


          if (cursorPoint === null) {
            setUsers(newUsers);
          } else {
            setUsers((prev) => [...prev, ...newUsers]);
          }

          setHasMore(hasMore);
          setCursorPoint(nextCursor || null);

        } else {
          setHasMore(false);
        }
      } catch (error) {
        setHasMore(false);
        
      } finally {
        setInitialLoading(false);
        setLoadingMore(false);
        isLoadingRef.current = false;
      }
    },
    [postId, reactionType, cursorPoint, hasMore, users.length]
  );

  const handleLoadMore = useCallback(() => {
    if (isLoadingRef.current || !hasMore || loadingMore) return;
    fetchUsers();
  }, [fetchUsers, hasMore, loadingMore]);

  const debouncedLoadMore = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => handleLoadMore(), 300);
  }, [handleLoadMore]);

  useEffect(() => {
    if (isVisible) {
      translateY.value = withSpring(0, {
        damping: 20,
        stiffness: 90,
        mass: 1
      });
      fetchUsers();
    } else {
      translateY.value = withTiming(1000, {
        duration: 300,
      });
      resetState();
    }
  }, [isVisible, fetchUsers]);

  
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });
  
  const resetState = () => {
    setUsers([]);
    setCursorPoint(null);
    setHasMore(true);
    setLoadingMore(false);
    isLoadingRef.current = false;
  };

  const renderUser = useCallback(
    ({ item }: { item: User }) => (
      <TouchableOpacity
        onPress={() => {
          onClose?.();
          router.push(`/userProfile/${item.username}`);
        }}
        className="flex-row items-center p-4 border-b border-gray-100"
      >
        <View className="h-12 w-12 bg-yellow-50 border border-yellow-warm rounded-full overflow-hidden flex items-center justify-center">
          {item.profileImg && isValidUrl(item.profileImg.toString()) ? (
            <Image
              source={{ uri: item.profileImg.toString() }}
              className="h-full w-full"
              resizeMode="cover"
            />
          ) : (
            <MaterialCommunityIcons name="account" size={32} color="#888" />
          )}
        </View>
        <View className="ml-3 flex-1">
          <Text className="font-poppins text-base text-black">{item.name}</Text>
          <Text className="font-poppins text-sm text-gray-500">
            @{item.username}
          </Text>
        </View>
      </TouchableOpacity>
    ),
    []
  );

  const keyExtractor = useCallback((item: User) => item.username, []);

  const isEmptyList = users.length === 0;

   if (initialLoading) {
      return (
        <Modal visible={isVisible} transparent animationType="none" onRequestClose={onClose}>
          <View className="flex-1 bg-black/40">
            <TouchableWithoutFeedback onPress={onClose}>
              <View className="flex-1" />
            </TouchableWithoutFeedback>
            <Animated.View style={[animatedStyle]} className="bg-white rounded-t-3xl h-[80%]">
              <View className="px-6 py-4 border-b border-gray-200 flex-row justify-between items-center">
                <Text className="text-xl font-poppinsSemiBold text-gray-900">{reactionType}</Text>
                <TouchableOpacity onPress={onClose} className="p-2 -mr-2">
                  <MaterialCommunityIcons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>
              <View className="flex-1 justify-center items-center">
                <ActivityIndicator size="large" color="#666" />
                <Text className="mt-4 text-gray-500 font-poppins">
                  Loading {reactionType.toLowerCase()}...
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
              {reactionType.charAt(0).toUpperCase() + reactionType.slice(1)}
            </Text>
            <TouchableOpacity onPress={onClose} className="p-2 -mr-2">
              <MaterialCommunityIcons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={users}
            renderItem={renderUser}
            keyExtractor={keyExtractor}
            onEndReached={debouncedLoadMore}
            onEndReachedThreshold={0.5}
            contentContainerStyle={{
              flexGrow: 1,
              ...(isEmptyList ? { justifyContent: "center" } : {}),
            }}
            ListEmptyComponent={
              !loadingMore ? (
                <EmptyComponent reactionType={reactionType} />
              ) : null
            }
            ListFooterComponent={<FooterLoader visible={loadingMore} />}
            removeClippedSubviews={true}
            windowSize={10}
            maxToRenderPerBatch={10}
            updateCellsBatchingPeriod={50}
          />
        </Animated.View>
      </View>
    </Modal>
  );
};

export default PostReactionsSheet;
