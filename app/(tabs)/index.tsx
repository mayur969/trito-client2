import { FlatList, Text, TouchableOpacity, View, Image } from "react-native";
import { router } from "expo-router";
import { Ionicons, Octicons, Feather } from "@expo/vector-icons";
import SocialPostCard from "@/components/socialPostComponents/SocialPostCard";
import useAuthStore from "@/store/authStore";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { getApi, postApi } from "@/services/ApiService";
import { apiEndpoints } from "@/constants/endPoints";
import SocketService from "@/services/SocketService";
import { NativeComponent } from "@/components/socialPostComponents/NativeAdCard";
import image from "@/constants/images";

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
interface ISocialPost {
  _id: string;
  files: IFile[];
  caption: string;
  likes: number;
  disLikes: number;
  comments: number;
  userId: IUser;
  createdAt: string;
  isLiked: boolean;
  isDisliked: boolean;
}

const isSocialPost = (
  item: ISocialPost | { type: "ad"; id: string }
): item is ISocialPost => {
  return (item as ISocialPost)._id !== undefined;
};

const EmptyComponent = memo(() => {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);

  return (
    <View className="flex-1 items-center justify-center py-10">
      <Text className="text-gray-500 text-base font-poppins">
        {isLoggedIn
          ? "You're all caught up!"
          : "Login to see posts from your network"}
      </Text>
    </View>
  );
});

const FooterLoader = memo(({ visible }: { visible: boolean }) => {
  if (!visible) return null;

  return (
    <View className="py-6 mb-4">
      <LoadingSpinner size={40} />
    </View>
  );
});

const HomeScreen = () => {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const [feedPosts, setFeedPosts] = useState<
    (ISocialPost | { type: "ad"; id: string })[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const isLoadingRef = useRef(false);
  const [isPageReady, setIsPageReady] = useState(false);
  const [visiblePosts, setVisiblePosts] = useState<Set<string>>(new Set());

  const checkAuthentication = useCallback(() => {
    if (!isLoggedIn) {
      router.push("/signIn");
      return false;
    }
    return true;
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) {
      setFeedPosts([]);
    }
  }, [isLoggedIn]);

  const handleMediaNavigation = useCallback(() => {
    if (checkAuthentication()) {
      router.push("/(socialPost)/media");
    }
  }, [checkAuthentication]);

  const handleChatNavigation = useCallback(() => {
    if (checkAuthentication()) {
      router.push("/(chat)/groups");
    }
  }, [checkAuthentication]);

  const handleRequestsNavigation = useCallback(() => {
    if (checkAuthentication()) {
      router.push("/requests");
    }
  }, [checkAuthentication]);

  const fetchFeedPosts = useCallback(
    async (shouldRefresh = false) => {
      if (isLoadingRef.current || (!shouldRefresh && !hasMore)) return;

      try {
        isLoadingRef.current = true;
        shouldRefresh ? setInitialLoading(true) : setLoadingMore(true);
        setLoading(true);

        const response = await getApi(apiEndpoints.socialPost.feedPosts);

        if (response.data.posts) {
          const feedPosts = response.data.posts;
          const nativeAd = { type: "ad", id: `ad-${Date.now()}` };

          setFeedPosts((prev) =>
            shouldRefresh ? [...feedPosts, nativeAd] : [...prev, ...feedPosts, nativeAd]
          );
          setHasMore(response.data.hasMore);
        } else {
          setHasMore(false);
        }
      } catch (error) {
        setHasMore(false);
      } finally {
        setInitialLoading(false);
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
        isLoadingRef.current = false;
      }
    },
    [hasMore]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPageReady(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // useEffect for pull feed update
  useEffect(() => {
    (async () => {
      if (checkAuthentication()) {
        postApi(apiEndpoints.socialPost.updateFeedPull, {}).catch((err) => {});
      }
    })();
  }, []);

  // Initialize socket when user is logged in
  useEffect(() => {
    if (isLoggedIn) {
      const socketService = SocketService.getInstance();
      const socket = socketService.initializeSocket();

      // Add any global socket event listeners here
      // if (socket) {
      //   socket.on("connect", () => {
      //     console.log("Socket connected in HomeScreen");
      //   });

      //   socket.on("error", ({ message }: { message: string }) => {
      //     console.error("Socket error:", message);
      //   });
      // }
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn || !isPageReady) return;
    fetchFeedPosts(true);
  }, [fetchFeedPosts, isLoggedIn, isPageReady]);

  const handleRefresh = useCallback(() => {
    if (isLoadingRef.current || !isLoggedIn) return;
    setRefreshing(true);
    fetchFeedPosts(true);
  }, [fetchFeedPosts, isLoggedIn]);

  const handleLoadMore = useCallback(() => {
    if (
      loading ||
      loadingMore ||
      !hasMore ||
      isLoadingRef.current ||
      !isLoggedIn
    )
      return;
    fetchFeedPosts();
  }, [hasMore, fetchFeedPosts, loading, loadingMore, isLoggedIn]);

  const debouncedLoadMore = useMemo(() => {
    let timeoutId: NodeJS.Timeout | null = null;
    return () => {
      if (isLoadingRef.current || loading || loadingMore || !hasMore) return;
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(handleLoadMore, 500);
    };
  }, [handleLoadMore, loading, loadingMore, hasMore]);

  const keyExtractor = useCallback(
    (item: ISocialPost | { type: "ad"; id: string }) => {
      return "type" in item && item.type === "ad"
        ? item.id
        : isSocialPost(item)
        ? item._id
        : "";
    },
    []
  );

  // const renderItem = useCallback(
  //   ({ item }: { item: ISocialPost }) => (
  //     <SocialPostCard post={item} isVisible={visiblePosts.has(item._id)} />
  //   ),
  //   [visiblePosts]
  // );

  const renderItem = useCallback(
    ({ item }: { item: ISocialPost | { type: "ad"; id: string } }) => {
      // console.log(item)
      // if ("type" in item && item.type === "ad") {
      //   return <NativeComponent />;
      // }

      return (
        <SocialPostCard
          post={item as ISocialPost}
          isVisible={isSocialPost(item) ? visiblePosts.has(item._id) : false}
        />
      );
    },
    [visiblePosts]
  );
  const isEmptyList = feedPosts.length === 0;

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50,
  };

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: any[] }) => {
      setVisiblePosts(new Set(viewableItems.map((item) => item.item._id)));
    },
    []
  );

  return (
    <View className="bg-feather-beige flex-1">
      <View className="px-6 pb-4 bg-feather-beige relative">
        <View className="flex items-center">
          <Image source={image.logo} style={{ height: 28, resizeMode: "contain" }} />
        </View>

        <View className="flex flex-row justify-between px-6 pb-4 bg-transparent  left-0 right-0 top-0 absolute z-10">
          <TouchableOpacity onPress={handleMediaNavigation}>
            <Octicons name="diff-added" size={28} />
          </TouchableOpacity>
          <View className="flex-row gap-3">
            {isLoggedIn && (
              <TouchableOpacity onPress={handleRequestsNavigation}>
                <Feather name="user-plus" size={28} />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={handleChatNavigation}>
              <Ionicons name="chatbubble-outline" size={28} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {initialLoading ? (
        <View className="flex-1 justify-center items-center">
          <LoadingSpinner size={60} />
          <Text className="mt-4 text-gray-500 font-poppins">
            Loading posts...
          </Text>
        </View>
      ) : (
        <FlatList
          data={feedPosts}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: 20,
            gap: 12,
            ...(isEmptyList ? { justifyContent: "center" } : {}),
          }}
          className="w-full"
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          onEndReached={debouncedLoadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={<FooterLoader visible={loadingMore} />}
          ListEmptyComponent={<EmptyComponent />}
          removeClippedSubviews={true}
          maxToRenderPerBatch={5}
          windowSize={10}
          initialNumToRender={5}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
        />
      )}
    </View>
  );
};

export default HomeScreen;
