import EventPostCard from "@/components/eventPostComponents/EventPostCard";
import { router } from "expo-router";
import { useEffect, useState, useCallback, useMemo, memo, useRef } from "react";
import { Text, TouchableOpacity, View, FlatList } from "react-native";
import { getApi } from "@/services/ApiService";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { apiEndpoints } from "@/constants/endPoints";

interface Destination {
  address: string;
  latitude: number;
  longitude: number;
}
interface HostUser {
  username: string;
  name: string;
  profileImg: string;
}

interface EventPostData {
  id: string;
  eventName: string;
  eventType: string;
  groupSize: number;
  groupComposition: string;
  destination: Destination;
  hostUser: HostUser;
  optOutDate: Date;
  departureDate: Date;
  members: number;
}

interface EventPost {
  status: string;
  eventPostData: EventPostData;
}

const EmptyComponent = memo(() => (
  <View className="flex-1 items-center justify-center py-10">
    <Text className="text-gray-500 text-base font-poppins">
      No upcoming events found
    </Text>
  </View>
));

const FooterLoader = memo(({ visible }: { visible: boolean }) => {
  if (!visible) return null;

  return (
    <View className="py-6 mb-4">
      <LoadingSpinner size={40} />
    </View>
  );
});

const EventCardItem = memo(({ item }: { item: EventPost }) => (
  <View className="mb-6">
    <EventPostCard page="upcoming" postData={item} />
  </View>
));

const Upcoming = () => {
  const [eventPosts, setEventPosts] = useState<EventPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [cursorPoint, setCursorPoint] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const isLoadingRef = useRef(false);

  const fetchEvents = useCallback(
    async (shouldRefresh = false) => {
      // Prevent new fetches when already loading
      if (isLoadingRef.current) return;
      
      // Don't fetch more if we have no more items and it's not a refresh
      if (!hasMore && !shouldRefresh) return;

      try {
        isLoadingRef.current = true;

        if (shouldRefresh) {
          setRefreshing(true);
          setCursorPoint(null);
          setHasMore(true); // Reset hasMore for refresh
        } else if (cursorPoint === null) {
          setInitialLoading(true);
        } else {
          setLoadingMore(true);
        }

        const response = await getApi(
          apiEndpoints.eventPost.getUserEventPosts,
          null,
          { type: "current", cursor: shouldRefresh ? null : cursorPoint }
        );

        if (response?.data) {
          const { data: newEvents, hasMore, nextCursor } = response.data;

          
          if (shouldRefresh) {
            setEventPosts(newEvents);
          } else {
            setEventPosts((prev) => [...prev, ...newEvents]);
          }
          setHasMore(hasMore);
          setCursorPoint(nextCursor);

        } else {
          setHasMore(false);
          if (shouldRefresh) setEventPosts([]);
        }

      } catch (error) {
        console.error("Error fetching events:", error);
        setHasMore(false);
        setCursorPoint(null);
        // On error, show empty state instead of keeping loading
        if (cursorPoint === null) {
          setEventPosts([]);
        }
      } finally {
        setInitialLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
        isLoadingRef.current = false;
      }
    },
    [cursorPoint, hasMore]
  );

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleRefresh = useCallback(() => {
    if (isLoadingRef.current) return;
    fetchEvents(true);
  }, [fetchEvents]);

  const handleLoadMore = useCallback(() => {
     if (isLoadingRef.current || !hasMore || loadingMore) return;
    fetchEvents();
  }, [hasMore,fetchEvents,loadingMore]);

  const debouncedLoadMore = useMemo(() => {
    let timeoutId: NodeJS.Timeout | null = null;
    return () => {
      if (isLoadingRef.current || loadingMore || !hasMore) return;
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        handleLoadMore();
      }, 500);
    };
  }, [handleLoadMore, hasMore, loadingMore]);

  const keyExtractor = useCallback(
    (item: EventPost) => item.eventPostData.id,
    []
  );

  const renderItem = useCallback(
    ({ item }: { item: EventPost }) => <EventCardItem item={item} />,
    []
  );

  const isEmptyList = eventPosts.length === 0;

  if (initialLoading) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        <LoadingSpinner size={60} />
        <Text className="mt-4 text-gray-500 font-poppins">
          Loading events...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white px-4 pt-8">
      <FlatList
        data={eventPosts}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 20,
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
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={5}
      />
    </View>
  );
};

export default Upcoming;
