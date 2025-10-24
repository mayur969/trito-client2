import CustomBtn from "@/components/CustomBtn";
import { VideoPlayer } from "@/components/VideoPlayer";
import { apiEndpoints } from "@/constants/endPoints";
import { patchApi } from "@/services/ApiService";
import { useSocialPostEditStore } from "@/store/socialPostStore";
import { isValidUrl } from "@/utils/validations";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { FunctionComponent, useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  TouchableOpacity,
  View,
  Text,
  Image,
  TextInput,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import PagerView from "react-native-pager-view";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

const Edit = () => {
  const [activePage, setActivePage] = useState(0);
  const [isFocused, setIsFocused] = useState(true);
  const [imageDimensions, setImageDimensions] = useState<
    Record<string, { width: number; height: number }>
  >({});

  const postId = useSocialPostEditStore((state) => state.id);
  const files = useSocialPostEditStore((state) => state.files);
  const caption = useSocialPostEditStore((state) => state.caption);
  const user = useSocialPostEditStore((state) => state.user);
  const reset = useSocialPostEditStore((state) => state.reset);
  const setCaption = useSocialPostEditStore((state) => state.setCaption);

  const handleEdit = async () => {
    try {
      const uri = apiEndpoints.socialPost.editPost.replace(
        "{socialPostId}",
        postId
      );
      
      const res = await patchApi(uri, {
        caption,
      });

      if(res.status === 200){
        Toast.show({
          type: "success",
          text1: "Post updated successfully",
          position: "top",
        });
        reset();
        router.back();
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
    }
  };

  const handleDiscard = () => {
    Alert.alert(
      "Discard Changes",
      "Are you sure you want to discard your changes?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Discard",
          style: "destructive",
          onPress: () => {
            reset();
            router.back();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-feather-beige">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Header Section */}
          <View className="px-6 py-3 bg-white shadow-sm">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-2xl font-poppinsSemiBold text-gray-800">
                Edit Post
              </Text>
              <TouchableOpacity
                onPress={handleDiscard}
                className="h-10 w-10 items-center justify-center rounded-full bg-gray-100"
              >
                <MaterialCommunityIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => router.push(`/userProfile/${user.username}`)}
              className="flex flex-row items-center gap-3"
            >
              {user.profile_img && isValidUrl(user.profile_img) ? (
                <View className="h-14 w-14 rounded-full overflow-hidden border-2 border-yellow-warm">
                  <Image
                    source={{
                      uri: user.profile_img.toString(),
                    }}
                    className="h-full w-full"
                    resizeMode="cover"
                  />
                </View>
              ) : (
                <View className="h-14 w-14 items-center justify-center bg-gray-100 rounded-full">
                  <MaterialCommunityIcons
                    name="account-circle-outline"
                    size={45}
                    color="#888"
                  />
                </View>
              )}
              <View className="justify-center">
                <Text className="text-md font-poppinsSemiBold text-gray-800">
                  {user.name}
                </Text>
                <Text className="text-sm font-poppins text-gray-500">
                  @{user.username}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Media Preview Section */}
          <View className="mt-2">
            <View className="w-full aspect-[4/5] bg-black overflow-hidden rounded-xl">
              <PagerView
                className="flex-1"
                style={{ flex: 1 }}
                initialPage={0}
                onPageSelected={(e) => setActivePage(e.nativeEvent.position)}
                key={files.length}
              >
                {files.map((file, index) => (
                  <View
                    key={`${file.key}-${index}`}
                    className="flex-1 justify-center items-center overflow-hidden relative"
                  >
                    {file.type === "image" ? (
                      <View className="w-full h-full justify-center items-center">
                        {file.uri ? (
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
                          />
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
                            isActive={isFocused && activePage === index}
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
            <View className="flex-row justify-center items-center gap-2 mt-3">
              {files.length > 1 &&
                files.map((_, index) => (
                  <View
                    key={index}
                    className={`w-2.5 h-2.5 rounded-full ${
                      activePage === index ? "bg-yellow-warm" : "bg-gray-300"
                    }`}
                  />
                ))}
            </View>
          </View>

          {/* Caption Section */}
          <View className="p-4 mt-2">
            <Text className="mb-2 font-semibold text-lg text-gray-800">
              Caption
            </Text>

            <TextInput
              className="min-h-44 font-poppins text-base text-gray-800 border border-gray-200 rounded-lg p-4 bg-gray-50"
              placeholder="Share your thoughts..."
              placeholderTextColor="#9CA3AF"
              multiline
              value={caption}
              onChangeText={setCaption}
              textAlignVertical="top"
              maxLength={150}
            />
            <Text
              className={`font-poppins w-full text-right text-sm mt-2 ${
                caption.length >= 130 ? "text-red-500" : "text-gray-400"
              }`}
            >
              {caption.length}/150
            </Text>
          </View>

          {/* Action Button */}
          <View className="px-6 pb-6 bg-white">
            <CustomBtn
              title="Save Changes"
              style="bg-yellow-warm py-4 rounded-2xl shadow-md"
              textStyle="font-poppinsSemiBold text-base text-feather-beige"
              onPress={handleEdit}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Edit;
