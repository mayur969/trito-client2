import {
  FunctionComponent,
  useEffect,
  useMemo,
  useState,
  useRef,
  useCallback,
} from "react";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { isValidUrl } from "@/utils/validations";
import useAuthStore from "@/store/authStore";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import RelationshipUsersSheet from "@/components/userProfileComponents/RelationshipUsersSheet";
import { apiEndpoints } from "@/constants/endPoints";
import { postApi, getApi } from "@/services/ApiService";
import { router } from "expo-router";
import PostViewModal from "@/components/modals/PostViewModal";
import { formatNumber } from "@/utils/transform";
import useChatGroupStore from "@/store/chatStore";
import Toast from "react-native-toast-message";

interface UserInfo {
  name: string;
  username: string;
  bio: string;
  profileImg: string | null;
  userPosts: number;
  friends: number;
  followers: number;
  following: number;
  isBlocked?: boolean;
  isFriend?: boolean;
  isFollower?: boolean;
  isInConnects?: boolean;
  friendRequestPermission?: boolean;
  followRequestPermission?: boolean;
  profileViewPermission?: boolean;
}

interface profilePageProps {
  profile: "loggedIn" | "searched";
  user: UserInfo;
}

interface Badge {
  id: string;
  name: string;
  imageUrl: string;
}

const ProfilePage: FunctionComponent<profilePageProps> = ({
  profile,
  user,
}) => {
  const [showSocialPosts, setShowSocialPosts] = useState(true);
  const [relationshipType, setRelationshipType] = useState<
    "Friends" | "Followers" | "Following"
  >("Friends");
  const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
  const [imageDimensions, setImageDimensions] = useState<
    Record<string, { width: number; height: number }>
  >({});
  const [posts, setPosts] = useState<ISocialPost[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);

  const [cursorPoint, setCursorPoint] = useState<string | null>(null);
  const [badgeCursorPoint, setBadgeCursorPoint] = useState<string | null>(null);

  const [loadingPosts, setLoadingPosts] = useState(false);
  const [loadingBadges, setLoadingBadges] = useState(false);

  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [hasMoreBadges, setHasMoreBadges] = useState(true);

  const [refreshing, setRefreshing] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const [profileMenu, setProfileMenu] = useState(false);
  const [selectedPost, setSelectedPost] = useState<ISocialPost | null>(null);
  const [isPostModalVisible, setIsPostModalVisible] = useState(false);

  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const isLoadingRef = useRef(false);

  const addGroup = useChatGroupStore((state) => state.addGroup);

  const {
    name,
    username,
    bio,
    profileImg,
    userPosts,
    friends,
    followers,
    following,
    isBlocked,
    isFriend,
    isFollower,
    isInConnects,
    friendRequestPermission,
    followRequestPermission,
    profileViewPermission,
  } = user;

  const profileStats = useMemo(() => {
    return [
      { label: "Posts", value: userPosts },
      { label: "Friends", value: friends },
      { label: "Followers", value: followers },
      { label: "Following", value: following },
    ];
  }, [userPosts, friends, followers, following]);

  const profileActions = useCallback(
    async (action: string) => {
      try {
        const url = apiEndpoints.user.profileActions;

        const response = await postApi(url, {
          action,
          targetUser: username,
        });

        if (response.status === 200) {
          router.replace(`/userProfile/${username}`);
        }
      } catch (error) {}
    },
    [username]
  );

  const openChat = async () => {
    try {
      const url = apiEndpoints.chats.createChatGroup.replace(
        "{username}",
        username
      );
      const response = await postApi(url, {});

      if (response.status === 200) {
        // add group to groups
        addGroup(response.data.chatGroup);
        router.push({
          pathname: "/(chat)/[chat]",
          params: { chat: response.data.chatGroup.id },
        });
      }
    } catch (err: any) {
      const status = err?.response?.status || err?.status;

      if (status === 403) {
        Toast.show({
          type: "error",
          text1: err.data.message,
          position: "top",
        });
      }
      if (status === 500) {
        Toast.show({
          type: "error",
          text1: err.data.message,
          text2: err.data?.error,
          position: "top",
        });
      }
    }
  };

  const getUserRelationships = useCallback(
    (relation: string) => {
      if (relation === "Posts") return;
      if (profile === "searched" && !profileViewPermission) return;

      setRelationshipType(relation as "Friends" | "Followers" | "Following");
      setIsBottomSheetVisible(true);
    },
    [profileViewPermission]
  );

  const handleBottomSheetClose = useCallback(() => {
    setIsBottomSheetVisible(false);
  }, []);

  const fetchPosts = useCallback(
    async (shouldRefresh = false) => {
      if (isLoadingRef.current) return;
      if (!hasMorePosts && !shouldRefresh) return;
      if (profileViewPermission === false) return;

      try {
        isLoadingRef.current = true;

        if (shouldRefresh) {
          setRefreshing(true);
          setCursorPoint(null);
          setHasMorePosts(true);
        } else if (cursorPoint === null) {
          setInitialLoading(true);
        } else {
          setLoadingPosts(true);
        }

        const uri =
          profile === "searched"
            ? apiEndpoints.socialPost.userSocialPosts.replace(
                "{userName}",
                username
              )
            : apiEndpoints.socialPost.userSocialPosts.replace(
                "/{userName}",
                ""
              );

        const response = await getApi(uri, null, {
          cursor: shouldRefresh ? null : cursorPoint,
        });

        if (response?.data) {
          const { posts: newPosts, hasMore, nextCursor } = response.data;

          if (shouldRefresh) {
            setPosts(newPosts);
          } else {
            setPosts((prev) => [...prev, ...newPosts]);
          }

          setHasMorePosts(hasMore);
          setCursorPoint(nextCursor);
        } else {
          setHasMorePosts(false);
          if (shouldRefresh) setPosts([]);
        }
      } catch (error) {
        setHasMorePosts(false);
        setCursorPoint(null);
        if (cursorPoint === null) {
          setPosts([]);
        }
      } finally {
        setInitialLoading(false);
        setLoadingPosts(false);
        setRefreshing(false);
        isLoadingRef.current = false;
      }
    },
    [username, profile, profileViewPermission]
  );

  const fetchBadges = useCallback(
    async (shouldRefresh = false) => {
      if (isLoadingRef.current) return;
      if (!hasMoreBadges && !shouldRefresh) return;

      // try {

      // isLoadingRef.current = true;

      // if (shouldRefresh) {
      //   setRefreshing(true);
      //   setBadgeCursorPoint(null);
      //   setHasMoreBadges(true);
      // } else if (badgeCursorPoint === null) {
      //   setInitialLoading(true);
      // } else {
      //   setLoadingBadges(true);
      // }

      //   const response = await getApi(
      //     `${apiEndpoints.user.userProfile}/${username}/badges`,
      //     null,
      //     { cursor: shouldRefresh ? null : badgeCursorPoint }
      //   );

      //   if (response?.data) {
      //     const { badges: newBadges, hasMore, nextCursor } = response.data;

      //     if (shouldRefresh) {
      //       setBadges(newBadges);
      //     } else {
      //       setBadges((prev) => [...prev, ...newBadges]);
      //     }

      //     setHasMoreBadges(hasMore);
      //     setBadgeCursorPoint(nextCursor);
      //   } else {
      //     setHasMoreBadges(false);
      //     if (shouldRefresh) setBadges([]);
      //   }
      // } catch (error) {
      //   setHasMoreBadges(false);
      //   setBadgeCursorPoint(null);
      //   if (badgeCursorPoint === null) {
      //     setBadges([]);
      //   }
      // } finally {
      //   setLoadingBadges(false);
      // setLoadingBadges(false);
      // setRefreshing(false);
      // isLoadingRef.current = false;
      // }
    },
    [username, hasMoreBadges, badgeCursorPoint]
  );

  useEffect(() => {
    if (showSocialPosts) {
      setPosts([]);
      setCursorPoint(null);
      setHasMorePosts(true);
      fetchPosts(true);
    } else {
      setBadges([]);
      setBadgeCursorPoint(null);
      setHasMoreBadges(true);
      fetchBadges(true);
    }
  }, [showSocialPosts]);

  const handleLoadMore = useCallback(() => {
    if (isLoadingRef.current) return;

    if (showSocialPosts) {
      if (hasMorePosts && !loadingPosts) {
        fetchPosts(false);
      }
    } else {
      if (hasMoreBadges && !loadingBadges) {
        fetchBadges(false);
      }
    }
  }, [
    showSocialPosts,
    hasMorePosts,
    loadingPosts,
    hasMoreBadges,
    loadingBadges,
    fetchPosts,
    fetchBadges,
  ]);

  const debouncedLoadMore = useMemo(() => {
    let timeoutId: NodeJS.Timeout | null = null;
    return () => {
      if (isLoadingRef.current) return;
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        handleLoadMore();
      }, 500);
    };
  }, [handleLoadMore]);

  const onRefresh = useCallback(async () => {
    if (isLoadingRef.current) return;
    setRefreshing(true);
    setCursorPoint(null);
    setBadgeCursorPoint(null);
    setHasMorePosts(true);
    setHasMoreBadges(true);

    if (showSocialPosts) {
      await fetchPosts(true);
    } else {
      await fetchBadges(true);
    }

    setRefreshing(false);
  }, [showSocialPosts, fetchPosts, fetchBadges]);

  const renderPostItem = ({ item }: { item: ISocialPost }) => {
    const file = item.files?.[0];

    if (!file) {
      return (
        <View className="w-1/3 aspect-[3/4] bg-gray-800 justify-center items-center p-1">
          <Text className="text-black font-poppins text-center px-2">
            No file available
          </Text>
        </View>
      );
    }

    const isImage = file.type === "image";
    const uri = file.uri;

    return (
      <TouchableOpacity
        className="w-1/3 aspect-[3/4] bg-feather-beige justify-center items-center p-[1px]"
        activeOpacity={0.8}
        onPress={() => {
          setSelectedPost(item);
          setIsPostModalVisible(true);
        }}
      >
        {uri ? (
          isImage ? (
            <Image
              source={{ uri }}
              className="w-full h-full"
              resizeMode={
                imageDimensions[file.key]
                  ? imageDimensions[file.key].width >
                    imageDimensions[file.key].height
                    ? "contain"
                    : "cover"
                  : "cover"
              }
            />
          ) : (
            <View className="w-full h-full items-center justify-center bg-black">
              <MaterialCommunityIcons
                name="play-circle"
                size={40}
                color="#FFFEFA"
              />
            </View>
          )
        ) : (
          <View className="w-full h-full items-center justify-center bg-black">
            <Text className="text-white font-poppins text-center px-2">
              Resource not available
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderBadgeItem = ({ item }: { item: Badge }) => (
    <View className="w-1/2 aspect-square p-3 items-center">
      <Image
        source={{ uri: item.imageUrl }}
        className="w-16 h-16 rounded-full"
        resizeMode="cover"
      />
      <Text
        className="text-xs text-gray-600 mt-1 text-center"
        numberOfLines={2}
      >
        {item.name}
      </Text>
    </View>
  );

  const renderFooter = () => {
    if (
      (showSocialPosts && !loadingPosts) ||
      (!showSocialPosts && !loadingBadges)
    )
      return null;
    return (
      <View className="py-4">
        <ActivityIndicator size="small" color="#F59E0B" />
      </View>
    );
  };

  const renderItem = useCallback(
    ({ item }: { item: ISocialPost | Badge }) => {
      if (showSocialPosts) {
        return renderPostItem({ item: item as ISocialPost });
      }
      return renderBadgeItem({ item: item as Badge });
    },
    [showSocialPosts]
  );

  return (
    <View className="flex-1 bg-feather-beige">
      <FlatList
        data={showSocialPosts ? posts : badges}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={3}
        onEndReached={debouncedLoadMore}
        onEndReachedThreshold={0.7}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#F59E0B"]}
            tintColor="#F59E0B"
          />
        }
        ListHeaderComponent={() => (
          <>
            {/* Profile Header */}
            <View className="px-6 pb-4">
              <View className="flex flex-row items-center">
                <View className="h-20 w-20 bg-yellow-50 border-2 border-yellow-warm rounded-full overflow-hidden shadow-sm flex items-center justify-center">
                  {profileImg && isValidUrl(profileImg.toString()) ? (
                    <Image
                      source={{
                        uri: profileImg.toString(),
                      }}
                      className="h-full w-full"
                      resizeMode="cover"
                    />
                  ) : (
                    <MaterialCommunityIcons
                      name="account"
                      size={60}
                      color="#888"
                    />
                  )}
                </View>
                <View className="ml-4 flex-1">
                  <Text className="font-poppins text-xl text-gray-900">
                    {name}
                  </Text>
                  <Text className="font-poppins text-base text-gray-500 mt-1">
                    @{username}
                  </Text>
                </View>

                {isLoggedIn && profile === "searched" && (
                  <View className="relative">
                    <View className="p-1 rounded-full bg-yellow-warm">
                      <TouchableOpacity
                        onPress={() => setProfileMenu((prev) => !prev)}
                        className="p-1"
                      >
                        <Ionicons
                          name="ellipsis-horizontal"
                          size={24}
                          color={"#FFFEFA"}
                        />
                      </TouchableOpacity>
                    </View>
                    {/* Profile Menu Dropdown */}
                    {profileMenu && (
                      <>
                        <TouchableOpacity
                          className="fixed inset-0 z-10"
                          onPress={() => setProfileMenu(false)}
                        />
                        <View className="absolute right-0 top-12 bg-white rounded-lg shadow-lg z-20 min-w-[120px] border border-gray-100">
                          <TouchableOpacity
                            className="px-4 py-3 border-b border-gray-100 hover:bg-gray-50 flex-row items-center gap-2"
                            onPress={() => {
                              setProfileMenu(false);
                              profileActions(isBlocked ? "unblock" : "block");
                            }}
                          >
                            {isBlocked ? (
                              <MaterialIcons
                                name="check-circle"
                                size={22}
                                color="green"
                              />
                            ) : (
                              <MaterialIcons name="block" size={22} color="red" />
                            )}
                            <Text
                              className={`font-poppins text-sm ${
                                isBlocked ? "text-gray-700" : "text-red-700"
                              }`}
                            >
                              {isBlocked ? "Unblock User" : "Block User"}
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            className="px-4 py-3 hover:bg-gray-50 flex-row items-center gap-2"
                            onPress={() => {
                              setProfileMenu(false);
                              router.push({
                                pathname: "/support" as any,
                                params: { reportedUsername: username },
                              });
                            }}
                          >
                            <MaterialIcons name="flag" size={22} color="orange" />
                            <Text className="font-poppins text-sm text-gray-700">
                              Report User
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </>
                    )}
                  </View>
                )}
              </View>

              {/* Bio */}
              {!!bio && (
                <View className="mt-2">
                  <Text className="text-base text-gray-700 leading-relaxed">
                    {bio}
                  </Text>
                </View>
              )}

              {/* Stats */}
              <View className="mt-4 flex-row justify-between bg-white rounded-2xl p-4 shadow-md">
                {profileStats.map((stat) => (
                  <TouchableOpacity
                    onPress={() => {
                      getUserRelationships(stat.label);
                    }}
                    key={stat.label}
                    className="flex-1 items-center"
                  >
                    <Text className="text-xl font-poppinsSemiBold text-gray-900">
                      {formatNumber(stat.value)}
                    </Text>
                    <Text className="text-sm font-poppins text-gray-500 mt-1">
                      {stat.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Action Buttons */}
            {isLoggedIn && profile === "searched" && (
              <View className="px-6 py-2">
                <View className="flex-row gap-2">
                  {/* Friend Button */}
                  {isFriend ? (
                    <TouchableOpacity
                      onPress={() => profileActions("unfriend")}
                      className="flex-1 flex-row items-center justify-center gap-1 py-2.5 px-4 rounded-3xl bg-yellow-warm border border-yellow-400"
                    >
                      <MaterialCommunityIcons
                        name="account-remove"
                        size={20}
                        color="#FFFEFA"
                      />
                      <Text
                        className="font-poppinsSemiBold text-sm text-feather-beige"
                        style={{ includeFontPadding: false }}
                      >
                        Unfriend
                      </Text>
                    </TouchableOpacity>
                  ) : friendRequestPermission ? (
                    <TouchableOpacity
                      onPress={() => {
                        profileActions("add-friend");
                      }}
                      className="flex-1 flex-row items-center justify-center gap-1 py-2.5 px-4 rounded-3xl bg-yellow-warm border border-yellow-400"
                    >
                      <FontAwesome5
                        name="user-friends"
                        size={16}
                        color="#FFFEFA"
                      />
                      <Text
                        className="font-poppinsSemiBold text-sm text-feather-beige"
                        style={{ includeFontPadding: false }}
                      >
                        Friend
                      </Text>
                    </TouchableOpacity>
                  ) : null}

                  {/* Follow Button */}
                  {isFollower ? (
                    <TouchableOpacity
                      onPress={() => profileActions("follow")}
                      className="flex-1 flex-row items-center justify-center gap-1 py-2.5 px-4 rounded-3xl bg-yellow-warm border border-yellow-400"
                    >
                      <MaterialCommunityIcons
                        name="account-minus"
                        size={20}
                        color="#FFFEFA"
                      />
                      <Text
                        className="font-poppinsSemiBold text-sm text-feather-beige"
                        style={{ includeFontPadding: false }}
                      >
                        Unfollow
                      </Text>
                    </TouchableOpacity>
                  ) : followRequestPermission ? (
                    <TouchableOpacity
                      onPress={() => profileActions("follow")}
                      className="flex-1 flex-row items-center justify-center gap-1 py-2.5 px-4 rounded-3xl bg-yellow-warm border border-yellow-400"
                    >
                      <MaterialCommunityIcons
                        name="account-plus"
                        size={20}
                        color="#FFFEFA"
                      />
                      <Text
                        className="font-poppinsSemiBold text-sm text-feather-beige "
                        style={{ includeFontPadding: false }}
                      >
                        Follow
                      </Text>
                    </TouchableOpacity>
                  ) : null}

                  {/* Chat Button - Only show if they are friends */}
                  {isInConnects && (
                    <TouchableOpacity
                      onPress={() => {
                        openChat();
                      }}
                      className="flex-row flex-1 items-center justify-center gap-1 py-2.5 px-4 rounded-3xl bg-yellow-warm border border-yellow-400"
                    >
                      <MaterialCommunityIcons
                        name="chat"
                        size={20}
                        color="#FFFEFA"
                      />
                      <Text
                        className="font-poppinsSemiBold text-sm text-feather-beige"
                        style={{ includeFontPadding: false }}
                      >
                        Chat
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}

            {/* Content Section Header */}
            <View className="px-6 py-4 flex-row justify-between items-center border-t border-gray-100">
              <Text className="text-xl font-poppinsSemiBold text-gray-900">
                {showSocialPosts ? "Posts" : "Badges"}
              </Text>
              <TouchableOpacity
                onPress={() => setShowSocialPosts((prev) => !prev)}
                className="rounded-full p-2 bg-yellow-warm"
              >
                <MaterialCommunityIcons
                  name={showSocialPosts ? "police-badge" : "postage-stamp"}
                  size={24}
                  color="#FFFEFA"
                />
              </TouchableOpacity>
            </View>
          </>
        )}
        ListEmptyComponent={() => {
          if (
            profileViewPermission !== undefined &&
            profileViewPermission === false &&
            showSocialPosts
          ) {
            return (
              <View className="flex-1 items-center justify-center py-8">
                <MaterialCommunityIcons
                  name={showSocialPosts ? "post-outline" : "medal-outline"}
                  size={48}
                  color="#9CA3AF"
                />
                <Text className="text-xl font-poppinsSemiBold text-gray-900 mt-4">
                  Private profile
                </Text>
                <Text className="text-base text-gray-500 mt-2 text-center px-6">
                  connect with user to see their posts.
                </Text>
              </View>
            );
          }
          if (showSocialPosts && userPosts === 0 && !loadingPosts) {
            return (
              <View className="flex-1 items-center justify-center py-8">
                <MaterialCommunityIcons
                  name={showSocialPosts ? "post-outline" : "medal-outline"}
                  size={48}
                  color="#9CA3AF"
                />
                <Text className="text-xl font-poppinsSemiBold text-gray-900 mt-4">
                  No Posts Yet
                </Text>
                <Text className="text-base text-gray-500 mt-2 text-center px-6">
                  When you share posts, they will appear here
                </Text>
              </View>
            );
          }

          if (!showSocialPosts && !loadingBadges) {
            return (
              <View className="flex-1 items-center justify-center py-8">
                <MaterialCommunityIcons
                  name={showSocialPosts ? "post-outline" : "medal-outline"}
                  size={48}
                  color="#9CA3AF"
                />
                <Text className="text-xl font-poppinsSemiBold text-gray-900 mt-4">
                  No Badges Yet
                </Text>
              </View>
            );
          }
        }}
        ListFooterComponent={renderFooter}
        showsVerticalScrollIndicator={false}
      />

      <RelationshipUsersSheet
        username={profile === "searched" ? username : ""}
        relationshipType={relationshipType}
        isVisible={isBottomSheetVisible}
        onClose={handleBottomSheetClose}
      />

      {selectedPost && (
        <PostViewModal
          socialPost={selectedPost}
          visible={isPostModalVisible}
          onClose={() => {
            setIsPostModalVisible(false);
            setSelectedPost(null);
          }}
          onDelete={() => {
            setPosts((prev) => prev.filter((p) => p.id !== selectedPost.id));
            setIsPostModalVisible(false);
            setSelectedPost(null);
          }}
          onEdit={() => {
            setIsPostModalVisible(false);
            setSelectedPost(null);
          }}
        />
      )}
    </View>
  );
};

export default ProfilePage;
