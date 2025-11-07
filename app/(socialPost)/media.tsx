import CustomBtn from "@/components/CustomBtn";
import { useImagePicker } from "@/hooks/useImagePicker";
import Fontisto from "@expo/vector-icons/Fontisto";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useCallback, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Image, Alert, BackHandler } from "react-native";
import PagerView from "react-native-pager-view";
import { SafeAreaView } from "react-native-safe-area-context";
import { VideoPlayer } from "@/components/VideoPlayer";
import { validateMediaFile } from "@/utils/validations";
import useSocialPostStore, { MediaFile } from "@/store/socialPostStore";
import { router, useFocusEffect, useNavigation } from "expo-router";

const Media = () => {
  const { assets, pick, clearAssets } = useImagePicker();
  const [errors, setErrors] = useState<Map<string, string>>(new Map());
  const [activePage, setActivePage] = useState(0);
  const files = useSocialPostStore((state) => state.files);
  const setFiles = useSocialPostStore((state) => state.setFiles);
  const removeFile = useSocialPostStore((state) => state.removeFileAtIndex);
  const clearStore = useSocialPostStore((state)=> state.resetData);
  const navigation = useNavigation();

  const handleCameraPress = async () => {
    if (assets.length >= 10) {
      Alert.alert(
        "Limit Reached",
        "You can't upload more than 10 media files in a single post."
      );
      return;
    }

    try {
      await pick({
        from: "camera",
        mediaTypes: ["images", "videos"],
        allowsMultiple: true,
      });
    } catch (error) {
    }
  };

  const handleGalleryPress = async () => {
    if (assets.length >= 10) {
      Alert.alert(
        "Limit Reached",
        "You can't upload more than 10 media files in a single post."
      );
      return;
    }

    try {
      await pick({
        from: "gallery",
        mediaTypes: ["images", "videos"],
        allowsMultiple: true,
      });
    } catch (error) {}
  };

  const removeMediaFile = (name: string, index: number) => {
    if (errors.has(name)) {
      setErrors((prev) => {
        const errorMap = new Map(prev);
        errorMap.delete(name);
        return errorMap;
      });
    }

    removeFile(index);

    setActivePage((prev) => {
      if (prev >= index) {
        return Math.max(0, prev - 1);
      }
      return prev;
    });
  };

  const proceed = () => {
    if (files.length === 0) {
      return;
    }

    if (errors.size > 0) {
      Alert.alert("Invalid Files", "please remove invalid files");
      return;
    }
    router.push("/caption");
  };

  useEffect(() => {
    const assetTrimLength = 10 - files.length;

    assets.splice(assetTrimLength);

    assets.forEach((asset, index) => {
      const error = validateMediaFile(asset);
      if (!error.status) {
        setErrors((prev) => {
          const updatedErrors = new Map(prev);
          updatedErrors.set(asset.name, error.msg);

          return updatedErrors;
        });
      }
    });
    setFiles(assets);
  }, [assets]);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        clearStore();
        return false; 
      };

      const subscription = BackHandler.addEventListener("hardwareBackPress", onBackPress);

      const removeListener = navigation.addListener("beforeRemove", () => {
        clearStore();
      });

      return () => {
        subscription.remove();
        removeListener(); 
      };
    }, [clearStore])
  );


  return (
    <SafeAreaView className="flex-1 bg-feather-beige">
      <View className="flex-1 py-6">
        <View className="flex-row justify-center gap-16">
          <TouchableOpacity
            onPress={handleCameraPress}
            className="items-center py-6"
          >
            <View className="bg-feather-beige rounded-full mb-2">
              <Fontisto name="camera" size={32} color="#333" />
            </View>
            <Text className="font-poppins text-gray-700">Camera</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleGalleryPress}
            className="items-center py-6"
          >
            <View className="bg-feather-beige rounded-full mb-2">
              <Ionicons name="images" size={32} color="#333" />
            </View>
            <Text className="font-poppins text-gray-700">Gallery</Text>
          </TouchableOpacity>
        </View>
        <View className="flex-1">
          {files.length > 0 ? (
            <View className="aspect-[4/5]">
              <PagerView
                style={{ flex: 1 }}
                initialPage={0}
                onPageSelected={(e) => setActivePage(e.nativeEvent.position)}
                key={files.length}
              >
                {files.map((file, index) => (
                  <View
                    key={`${file.name}-${index}`}
                    className="flex-1 justify-center items-center bg-black rounded-lg overflow-hidden relative"
                  >
                    {file.type?.startsWith("image/") ? (
                      <View className="w-full h-full">
                        <Image
                          source={{ uri: file.uri }}
                          className="w-full h-full"
                          resizeMode={
                            file.width && file.height
                              ? file.width > file.height
                                ? "contain"
                                : "cover"
                              : "cover"
                          }
                        />
                      </View>
                    ) : (
                      <View className="flex-1 w-full">
                        <VideoPlayer
                          uri={file.uri}
                          name={file.name || "Untitled"}
                          isActive={activePage === index}
                        />
                      </View>
                    )}
                    {errors.size > 0 && errors.has(file.name) && (
                      <View className="absolute flex-1 top-0 bottom-0 right-0 left-0 bg-black/60 justify-center items-center p-4 z-10">
                        <Text className="text-white text-center font-poppinsSemiBold">
                          {errors.get(file.name)}
                        </Text>
                      </View>
                    )}
                    <TouchableOpacity
                      onPress={() => removeMediaFile(file.name, index)}
                      className="absolute top-2 right-2 z-20"
                    >
                      <Ionicons
                        name="close-circle-sharp"
                        size={32}
                        color="white"
                      />
                      {/* cross with funtionality */}
                    </TouchableOpacity>
                  </View>
                ))}
              </PagerView>
              <View className="flex-row justify-center items-center gap-2 mt-4">
                {files.map((_, index) => (
                  <View
                    key={index}
                    className={`w-2 h-2 rounded-full ${
                      activePage === index ? "bg-yellow-warm" : "bg-gray-300"
                    }`}
                  />
                ))}
              </View>
            </View>
          ) : (
            <View className="flex-1 justify-center items-center">
              <Text className="text-gray-500">No media selected</Text>
              <Text className="text-sm text-gray-400">
                Select media from camera or gallery
              </Text>
            </View>
          )}
        </View>
        <View className="px-6">
          <CustomBtn
            title={files.length > 0 ? "Continue" : "Add Media"}
            style="bg-yellow-warm py-4 rounded-2xl shadow-sm"
            textStyle="font-poppinsSemiBold text-base text-feather-beige"
            onPress={proceed}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default Media;
