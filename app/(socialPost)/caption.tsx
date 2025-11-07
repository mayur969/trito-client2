import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import CustomBtn from "@/components/CustomBtn";
import useSocialPostStore from "@/store/socialPostStore";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { postApi } from "@/services/ApiService";
import { apiEndpoints } from "@/constants/endPoints";
import { addUploadToQueue, uploadInParts } from "@/lib/upload/backgroundUpload";
import Toast from "react-native-toast-message";

const Caption = () => {
  const files = useSocialPostStore((state) => state.files);
  const caption = useSocialPostStore((state) => state.caption);
  const setCaption = useSocialPostStore((state) => state.setCaption);
  const resetSocialPostData = useSocialPostStore((state) => state.resetData);
  const [isPosting, setIsPosting] = useState(false);

  const handlePost = async () => {
    if (files.length === 0) return;
    setIsPosting(true);
    try {
      const data = files.map((file) => {
        const partCount = Math.ceil(
          file.size ? file.size / (5 * 1024 * 1024) : 0
        );

        return {
          filename: file.name,
          fileType: file.type,
          size: file.size,
          duration: file.duration,
          partCount,
        };
      });

      const response = await postApi(apiEndpoints.socialPost.createPost, {
        files: data,
        caption,
      });

      const responseData = response.data.files;

      files.map(async (file, i) => {
        const responseFileData = responseData.filter(
          (doc: {
            filename: string;
            key: string;
            uploadId: string;
            parts: { partNumber: string; signedUrl: string }[];
          }) => file.name === doc.filename
        );

        const uploadPayload = {
          key: responseFileData[0].key,
          uploadId: responseFileData[0].uploadId,
          fileUri: file.uri,
          fileType: file.type,
          size: file.size ?? 0,
          parts: responseFileData[0].parts,
        };

        addUploadToQueue(uploadPayload);
        uploadInParts(uploadPayload);
      });

      resetSocialPostData();

      router.replace("/(tabs)");
    } catch (err: any) {
      const status = err?.response?.status || err?.status;

      if (status === 403) {
        Toast.show({
          type: "error",
          text1: err.data.message,
          position: "top",
        });
        resetSocialPostData();

        router.replace("/(tabs)");
      }
    } finally {
      setIsPosting(false);
    }
  };

  const discard = () => {
    Alert.alert("Discard post", "do you want to discard current post.", [
      {
        text: "yes",
        style: "default",
        onPress: () => {
          resetSocialPostData();
          router.replace("/");
        },
      },
      {
        text: "no",
        style: "default",
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-feather-beige">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="flex-1">
          <View className="flex-row items-center justify-between p-4 bg-white">
            <TouchableOpacity
              onPress={() => router.back()}
              className="p-2 rounded-full active:bg-gray-100"
            >
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
            <Text className="flex-1 text-center font-poppins text-lg font-semibold">
              Add Caption
            </Text>
            <TouchableOpacity
              onPress={discard}
              className="p-2 rounded-full active:bg-gray-100"
            >
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <View className="flex-1 p-4">
            <View className="bg-white rounded-xl p-4">
              <Text className="mb-2 font-semibold text-base text-gray-700">
                Caption
              </Text>

              <TextInput
                className="min-h-44 font-poppins text-base text-gray-800 border border-gray-200 rounded-lg p-4 bg-gray-50"
                placeholder="Write a caption..."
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
          </View>
        </View>

        <View className="p-6 border-gray-200 bg-white">
          <CustomBtn
            title={isPosting ? "Posting..." : "Post"}
            style="bg-yellow-warm py-4 rounded-2xl shadow-sm"
            textStyle="font-poppinsSemiBold text-base text-feather-beige"
            onPress={handlePost}
            disabled={isPosting}
            icon={isPosting ? <ActivityIndicator color="#fff" /> : null}
          />
        </View>

        {/* <Toast /> */}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Caption;
