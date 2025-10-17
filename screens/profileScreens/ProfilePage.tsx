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
  ScrollView,
  FlatList,
  ActivityIndicator,
  Dimensions,
  RefreshControl,
} from "react-native";
import { isValidUrl } from "@/utils/validations";
import useAuthStore from "@/store/authStore";
import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import RelationshipUsersSheet from "@/components/userProfileComponents/RelationshipUsersSheet";
import { apiEndpoints } from "@/constants/endPoints";
import { postApi, getApi } from "@/services/ApiService";
import { router } from "expo-router";
import PostViewModal from "@/components/modals/PostViewModal";
import { useSocialPostEditStore } from "@/store/socialPostStore";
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
interface profilePageProps {
  profile: "loggedIn" | "searched";
  user: UserInfo;
}

interface Badge {
  _id: string;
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
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [loadingBadges, setLoadingBadges] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [hasMoreBadges, setHasMoreBadges] = useState(true);
  const [profileMenu, setProfileMenu] = useState(false);
  const [selectedPost, setSelectedPost] = useState<ISocialPost | null>(null);
  const [isPostModalVisible, setIsPostModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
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
      const url = apiEndpoints.chats.createChatGroup;
      const response = await postApi(url, {
        userName: username,
      });

      if (response.status === 200) {
        // add group to groups
        addGroup(response.data.chatGroup);
        router.push({
          pathname: "/(chat)/[chat]",
          params: { chat: response.data.chatGroup._id },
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
    async (pageNum: number) => {
      if (
        !hasMorePosts ||
        loadingPosts ||
        (profileViewPermission !== undefined && profileViewPermission === false)
      )
        return;

      setLoadingPosts(true);
      try {
        const uri =
          profile === "searched"
            ? apiEndpoints.socialPost.userSocialPosts.replace(
                ":userName",
                username
              )
            : apiEndpoints.socialPost.userSocialPosts.replace("/:userName", "");

        const response = await getApi(uri, null, {
          page: pageNum,
        });

        const newPosts = response.data.posts;

        if (pageNum === 1) {
          setPosts(newPosts);
        } else {
          setPosts((prev) => [...prev, ...newPosts]);
        }

        setHasMorePosts(response.data.hasMore);
      } catch (error) {
      } finally {
        setLoadingPosts(false);
      }
    },
    [username, hasMorePosts, profile, loadingPosts]
  );

  const fetchBadges = useCallback(
    async (pageNum: number) => {
      if (!hasMoreBadges || loadingBadges) return;

      // setLoadingBadges(true);
      // try {
      //   const response = await getApi(
      //     `${apiEndpoints.user.userProfile}/${username}/badges?page=${pageNum}&limit=${ITEMS_PER_PAGE}`
      //   );
      //   const newBadges = response.data.badges;

      //   if (pageNum === 1) {
      //     setBadges(newBadges);
      //   } else {
      //     setBadges((prev) => [...prev, ...newBadges]);
      //   }

      //   setHasMoreBadges(response.data.hasMore);
      // } catch (error) {
      // } finally {
      //   setLoadingBadges(false);
      // }
    },
    [username, hasMoreBadges, loadingBadges]
  );

  useEffect(() => {
    fetchPosts(1);
  }, []);

  useEffect(() => {
    if (showSocialPosts === true) return;
    if (showSocialPosts) {
      setPosts([]);
      setPage(1);
      setHasMorePosts(true);
      fetchPosts(1);
    } else {
      setBadges([]);
      setPage(1);
      setHasMoreBadges(true);
      fetchBadges(1);
    }
  }, [showSocialPosts]);

  const handleLoadMore = () => {
    if (showSocialPosts) {
      if (hasMorePosts && !loadingPosts) {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchPosts(nextPage);
      }
    } else {
      if (hasMoreBadges && !loadingBadges) {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchBadges(nextPage);
      }
    }
  };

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

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    setHasMorePosts(true);
    setHasMoreBadges(true);

    if (showSocialPosts) {
      await fetchPosts(1);
    } else {
      await fetchBadges(1);
    }

    setRefreshing(false);
  }, [showSocialPosts, fetchPosts, fetchBadges]);

  return (
    <View className="flex-1 bg-feather-beige">
      <FlatList
        data={showSocialPosts ? posts : badges}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        numColumns={3}
        onEndReached={handleLoadMore}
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
                    onPress={() =>{
                      getUserRelationships(stat.label)}
                    } 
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
                        profileActions("add-friend")}}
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
                      onPress={() =>{
                        openChat()
                      } 
                    }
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

                  <View className="p-2 rounded-full bg-yellow-warm">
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
                    {profileMenu && (
                      <>
                        <TouchableOpacity
                          // className="fixed inset-0 z-10"
                          onPress={() => setProfileMenu(false)}
                        />
                        <View className="absolute right-0 top-16 bg-white rounded-lg shadow-lg z-20 min-w-[120px] border border-gray-100">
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
                              <MaterialIcons
                                name="block"
                                size={22}
                                color="red"
                              />
                            )}
                            <Text
                              className={`font-poppins text-sm ${
                                isBlocked ? "text-gray-700" : "text-red-700"
                              }`}
                            >
                              {isBlocked ? "Unblock User" : "Block User"}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </>
                    )}
                  </View>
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
            setPosts((prev) => prev.filter((p) => p._id !== selectedPost._id));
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
