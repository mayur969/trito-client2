import EventPostCard from "@/components/eventPostComponents/EventPostCard";
import { router } from "expo-router";
import {
  useEffect,
  useState,
  useCallback,
  useMemo,
  memo,
  useRef,
} from "react";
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
interface HostUser{
  username: string;
  name:string;
  profileImg: string;
}

interface EventPostData {
  _id: string;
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
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const isLoadingRef = useRef(false);

  const fetchEvents = useCallback(
    async (pageNumber = 1, shouldRefresh = false) => {
      // Prevent new fetches when already loading or when we have no more items
      if (isLoadingRef.current) return;
      if (pageNumber > 1 && !hasMore) return;

      try {
        isLoadingRef.current = true;

        if (pageNumber === 1) {
          setInitialLoading(true);
        } else {
          setLoadingMore(true);
        }
        setLoading(true);

        // Replace with your actual API endpoint for fetching upcoming events
        const response = await getApi(
          apiEndpoints.eventPost.getUserEventPosts,
          null,
          { type: "current", page: pageNumber }
        );

        if (response.data.finalResult) {
          const newEvents = response.data.finalResult;
          if (shouldRefresh) {
            setEventPosts(newEvents);
          } else {
            setEventPosts((prev) => [...prev, ...newEvents]);
          }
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
    fetchEvents();
  }, [fetchEvents]);

  const handleRefresh = useCallback(() => {
    if (isLoadingRef.current) return;
    setRefreshing(true);
    setPage(1);
    fetchEvents(1, true);
  }, [fetchEvents]);

  const handleLoadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore || isLoadingRef.current) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchEvents(nextPage);
  }, [hasMore, page, fetchEvents, loading, loadingMore]);

  const debouncedLoadMore = useMemo(() => {
    let timeoutId: NodeJS.Timeout | null = null;
    return () => {
      if (isLoadingRef.current || loading || loadingMore || !hasMore) return;
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        handleLoadMore();
      }, 500);
    };
  }, [handleLoadMore]);

  const keyExtractor = useCallback(
    (item: EventPost) => item.eventPostData._id,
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
