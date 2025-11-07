import { View, Text, Image, TouchableOpacity } from "react-native";
import {
  FunctionComponent,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import PagerView from "react-native-pager-view";
import useAuthStore from "@/store/authStore";
import { router, useFocusEffect } from "expo-router";
import { VideoPlayer } from "../VideoPlayer";
import { isValidUrl } from "@/utils/validations";
import { apiEndpoints } from "@/constants/endPoints";
import { deleteApi, postApi } from "@/services/ApiService";
import PostReactionsSheet from "./PostReactionsSheet";
import PostCommentsSheet from "./PostCommentsSheet";
import { useSocialPostEditStore } from "@/store/socialPostStore";
import { formatNumber } from "@/utils/transform";
import { LoadingShimmer } from "@/components/LoadingShimmer";
import { memo } from "react";

type SocialPost = {
  post: ISocialPost;
  isVisible?: boolean;
  onDelete?: () => void;
  onEdit?: () => void;
};

const SocialPostCard: FunctionComponent<SocialPost> = memo(
  ({ post, isVisible = false, onDelete, onEdit }) => {
    const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
    const setCaption = useSocialPostEditStore((state) => state.setCaption);
    const setId = useSocialPostEditStore((state) => state.setId);
    const setFiles = useSocialPostEditStore((state) => state.setFiles);
    const setUser = useSocialPostEditStore((state) => state.setUser);
    const [imageDimensions, setImageDimensions] = useState<
      Record<string, { width: number; height: number }>
    >({});
    const [activePage, setActivePage] = useState(0);
    const loggedUser = useAuthStore((state) => state.userInfo);
    const [isLiked, setIsLiked] = useState<boolean>(post.is_liked);
    const [isDisliked, setIsDisliked] = useState<boolean>(post.is_disliked);
    const [likes, setLikes] = useState<number>(post.likes);
    const [postMenu, setPostMenu] = useState(false);
    const [dislikes, setDislikes] = useState<number>(post.dislikes);
    const [comments, setcomments] = useState<number>(post.comments);
    const [showReactionsSheet, setShowReactionsSheet] = useState(false);
    const [reactionType, setReactionType] = useState<"like" | "dislike">(
      "like"
    );
    const [showCommentsSheet, setShowCommentsSheet] = useState(false);
    const [isFocused, setIsFocused] = useState(true);
    const [imageLoading, setImageLoading] = useState<Record<string, boolean>>(
      {}
    );
    const [profileImgLoading, setProfileImgLoading] = useState<boolean>(false);

    const isOwnPost = useMemo(
      () => loggedUser?.name === post.user.name,
      [loggedUser, post.user.name]
    );

    const filesLength = useMemo(() => post.files.length, [post.files]);

    useFocusEffect(
      useCallback(() => {
        setIsFocused(true);
        return () => {
          setIsFocused(false);
        };
      }, [])
    );

    const handleLike = useCallback(async () => {
      if (!isLoggedIn) router.push("/signIn");
      setDislikes((prev) => (isDisliked ? prev - 1 : prev));
      setIsDisliked(false);
      setLikes((prev) => (isLiked ? prev - 1 : prev + 1));
      setIsLiked((prev) => !prev);
      try {
        const url = apiEndpoints.socialPost.socialPostActions.replace(
          "{socialPostId}",
          post.id
        );
        postApi(url, {}, null, { action: "like" });
      } catch (error) {}
    }, [isDisliked, isLiked, isLoggedIn, post.id]);

    const handleDislike = useCallback(() => {
      if (!isLoggedIn) router.push("/signIn");
      setLikes((prev) => (isLiked ? prev - 1 : prev));
      setIsLiked(false);
      setDislikes((prev) => (isDisliked ? prev - 1 : prev + 1));
      setIsDisliked((prev) => !prev);
      try {
        const url = apiEndpoints.socialPost.socialPostActions.replace(
          "{socialPostId}",
          post.id
        );
        postApi(url, {}, null, { action: "dislike" });
      } catch (error) {}
    }, [isDisliked, isLiked, isLoggedIn, post.id]);

    const handleShowLikes = useCallback(() => {
      setReactionType("like");
      setShowReactionsSheet(true);
    }, []);

    const handleShowDislikes = useCallback(() => {
      setReactionType("dislike");
      setShowReactionsSheet(true);
    }, []);

    const handleShowComments = useCallback(() => {
      setShowCommentsSheet(true);
    }, []);

    const handleEdit = useCallback(() => {
      setPostMenu(false);
      setId(post.id);
      setFiles(post.files);
      setCaption(post.caption);
      setUser(post.user);
      if (onEdit) {
        onEdit();
      }
      router.push("/(socialPost)/edit");
    }, [onEdit, post, setCaption, setFiles, setId, setUser]);

    const handleDelete = useCallback(async () => {
      setPostMenu(false);
      await deletePost(post.id);
    }, [post.id]);

    useEffect(() => {
      post.files.forEach((file) => {
        if (file.type === "image" && file.uri && !imageDimensions[file.key]) {
          Image.getSize(
            file.uri,
            (width, height) => {
              setImageDimensions((prev) => ({
                ...prev,
                [file.key]: { width, height },
              }));
            },
            () => {}
          );
        }
      });
    }, [filesLength]);

    const deletePost = async (id: string) => {
      try {
        const url = apiEndpoints.socialPost.deletePost.replace(
          "{socialPostId}",
          id
        );
        const response = await deleteApi(url, {});
        if (response.status === 200 && typeof onDelete === "function") {
          onDelete();
        }
      } catch (error) {}
    };

    return (
      <>
        <View className="flex-1">
          <View className="flex-1 flex-row items-center justify-between px-6 pb-1">
            <TouchableOpacity
              onPress={() => router.push(`/userProfile/${post.user.username}`)}
              className="flex flex-row items-center gap-2"
            >
              {post.user.profile_img && isValidUrl(post.user.profile_img) ? (
                <View className="h-12 w-12 rounded-full overflow-hidden justify-center items-center">
                  {profileImgLoading && (
                    <View className="absolute inset-0 z-10 w-full h-full">
                      <LoadingShimmer borderRadius={24} />
                    </View>
                  )}
                  <Image
                    source={{
                      uri: post.user.profile_img.toString(),
                    }}
                    className="h-full w-full"
                    resizeMode="cover"
                    onLoadStart={() => setProfileImgLoading(true)}
                    onLoadEnd={() => setProfileImgLoading(false)}
                    onError={() => setProfileImgLoading(false)}
                  />
                </View>
              ) : (
                <View className="h-12 w-12 items-center justify-center">
                  <MaterialCommunityIcons
                    name="account-circle-outline"
                    size={40}
                    color="#888"
                  />
                </View>
              )}
              <View className="justify-center">
                <Text className="text-base">{post.user.name}</Text>
                <Text className="text-xs">{post.user.username}</Text>
              </View>
            </TouchableOpacity>

            {isOwnPost && (
              <View className="relative">
                <TouchableOpacity
                  onPress={() => setPostMenu((prev) => !prev)}
                  className="p-1"
                >
                  <Ionicons name="ellipsis-horizontal" size={24} />
                </TouchableOpacity>
                {postMenu && (
                  <>
                    <TouchableOpacity
                      className="fixed inset-0 z-10"
                      onPress={() => setPostMenu(false)}
                    />
                    <View className="absolute right-0 top-10 bg-white rounded-lg shadow-lg z-20 min-w-[120px] border border-gray-100">
                      <TouchableOpacity
                        className="px-4 py-3 border-b border-gray-100 hover:bg-gray-50 flex-row items-center gap-2"
                        onPress={handleEdit}
                      >
                        <FontAwesome6 name="edit" size={18} color="#4B5563" />
                        <Text className="font-poppins text-gray-700 text-sm">
                          Edit Post
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        className="px-4 py-3 hover:bg-gray-50 flex-row items-center gap-2"
                        onPress={handleDelete}
                      >
                        <MaterialIcons
                          name="delete"
                          size={20}
                          color="#DC2626"
                        />
                        <Text className="font-poppins text-red-600 text-sm">
                          Delete Post
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            )}
          </View>

          {/* Pager View */}
          <View className="w-full aspect-[4/5] bg-black overflow-hidden">
            <PagerView
              className="flex-1"
              style={{ flex: 1 }}
              initialPage={0}
              onPageSelected={(e) => setActivePage(e.nativeEvent.position)}
              key={filesLength}
            >
              {post.files.map((file, index) => (
                <View
                  key={`${file.key}-${index}`}
                  className="flex-1 justify-center items-center overflow-hidden relative"
                >
                  {file.type === "image" ? (
                    <View className="w-full h-full justify-center items-center">
                      {file.uri ? (
                        <>
                          {imageLoading[file.key] !== false && (
                            <View className="absolute inset-0 z-10 w-full h-full">
                              <LoadingShimmer borderRadius={8} />
                            </View>
                          )}
                          <Image
                            source={{ uri: file.uri }}
                            className="w-full h-full"
                            resizeMode={
                              imageDimensions[file.key]
                                ? imageDimensions[file.key].width >
                                  imageDimensions[file.key].height
                                  ? "contain"
                                  : "cover"
                                : "cover"
                            }
                            onLoadStart={() =>
                              setImageLoading((prev) => ({
                                ...prev,
                                [file.key]: true,
                              }))
                            }
                            onLoadEnd={() =>
                              setImageLoading((prev) => ({
                                ...prev,
                                [file.key]: false,
                              }))
                            }
                            onError={() =>
                              setImageLoading((prev) => ({
                                ...prev,
                                [file.key]: false,
                              }))
                            }
                          />
                        </>
                      ) : (
                        <Text className="font-poppins text-white">
                          Resource not available
                        </Text>
                      )}
                    </View>
                  ) : (
                    <View className="flex-1 w-full justify-center items-center">
                      {file.uri ? (
                        <VideoPlayer
                          uri={file.uri}
                          name={file.key || "Untitled"}
                          isActive={
                            isVisible && isFocused && activePage === index
                          }
                        />
                      ) : (
                        <Text className="font-poppins text-white">
                          Resource not available
                        </Text>
                      )}
                    </View>
                  )}
                </View>
              ))}
            </PagerView>
          </View>
          <View className="flex-row justify-center items-center gap-2 mt-2">
            {filesLength > 1 &&
              post.files.map((_, index) => (
                <View
                  key={index}
                  className={`w-2 h-2 rounded-full ${
                    activePage === index ? "bg-yellow-warm" : "bg-gray-300"
                  }`}
                />
              ))}
          </View>
        </View>

        {/* Post stats */}
        <View className="flex-row justify-between px-4 py-2">
          <View className="flex-row gap-4">
            <TouchableOpacity
              onPress={handleLike}
              className="flex-row items-center gap-2"
            >
              <MaterialCommunityIcons
                name={isLiked ? "thumb-up" : "thumb-up-outline"}
                size={24}
                color={isLiked ? "#F59E0B" : "#666"}
              />
              <TouchableOpacity onPress={handleShowLikes}>
                <Text className="text-gray-600">{formatNumber(likes)}</Text>
              </TouchableOpacity>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleDislike}
              className="flex-row items-center gap-2"
            >
              <MaterialCommunityIcons
                name={isDisliked ? "thumb-down" : "thumb-down-outline"}
                size={24}
                color={isDisliked ? "#F59E0B" : "#666"}
              />
              <TouchableOpacity onPress={handleShowDislikes}>
                <Text className="text-gray-600">{formatNumber(dislikes)}</Text>
              </TouchableOpacity>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleShowComments}
              className="flex-row items-center gap-2"
            >
              <Ionicons name="chatbubble-outline" size={24} color="#666" />
              <Text className="text-gray-600">{formatNumber(comments)}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Caption */}
        {post.caption && (
          <Text className="px-6 font-poppins pb-2">{post.caption}</Text>
        )}

        <PostReactionsSheet
          postId={post.id}
          reactionType={reactionType}
          isVisible={showReactionsSheet}
          onClose={() => setShowReactionsSheet(false)}
        />

        <PostCommentsSheet
          postId={post.id}
          isVisible={showCommentsSheet}
          onClose={() => setShowCommentsSheet(false)}
        />
      </>
    );
  }
);

export default SocialPostCard;
