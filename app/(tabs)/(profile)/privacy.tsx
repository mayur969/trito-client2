import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { View, Text, TouchableOpacity, Pressable, Modal } from "react-native";
import { useState, useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { apiEndpoints } from "@/constants/endPoints";
import { ApiError, handleApiError, postApi, getApi } from "@/services/ApiService";
import { api } from "@/services/axiosService";
import {
  privacyLevelLabels,
  privacyLevels,
  PrivacySettings,
} from "@/types/privacySettings";

const privacy = () => {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const initialValues = useRef<PrivacySettings | null>(null);

  const { control, watch, getValues, setValue } = useForm<PrivacySettings>({
    defaultValues: {
      profileView: "friends",
      follow: "network",
      comments: "friends",
      likes_dislikes: "friends",
    },
  });

  const loadPrivacySettings = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getApi<{ privacyPolicy: PrivacySettings }>(
        apiEndpoints.user.getPrivacyPolicy
      );
      const { profileView, follow, comments, likes_dislikes } = response.data.privacyPolicy;

      const filteredPrivacyData = {
        profileView,
        follow,
        comments,
        likes_dislikes,
      };
      Object.entries(filteredPrivacyData).forEach(
        ([settingKey, settingValue]) => {
          setValue(settingKey as keyof PrivacySettings, settingValue as string);
        }
      );
      initialValues.current = { ...filteredPrivacyData };
    } catch (error) {
      setError("Failed to load privacy settings. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPrivacySettings();
  }, []);

  useEffect(() => {
    return () => {
      const savePrivacySettings = async () => {
        const currentValues = getValues();

        if (
          initialValues.current &&
          hasValuesChanged(initialValues.current, currentValues)
        ) {
          const formData = new FormData();
          Object.entries(currentValues).forEach(
            ([key, value]) => {
              formData.append(key, value);
            }
          );

          try {
            await postApi(apiEndpoints.user.setPrivacyPolicy, formData);
          } catch (error) {
            const errorMessage = handleApiError(error as ApiError);
            setError(errorMessage);
            setShowErrorModal(true);
          }
        }
      };
      
      savePrivacySettings();
    };
  }, []);
  
  const hasValuesChanged = (
    initial: PrivacySettings,
    current: PrivacySettings
  ): boolean => {
    return Object.keys(initial).some(
      (key) =>
        initial[key as keyof PrivacySettings] !==
        current[key as keyof PrivacySettings]
    );
  };

  const renderPrivacyOption = (
    key: keyof PrivacySettings,
    options: string[],
    title: string
  ) => (
    <Controller
      name={key}
      control={control}
      render={({ field: { value, onChange } }) => (
        <View className="px-6 mt-8 ">
          <Text className="font-poppins text-md text-gray-500 mb-4">{title}</Text>
          <View className="flex flex-row flex-wrap gap-3">
            {options.map((option) => (
              <Pressable key={option} onPress={() => onChange(option)}>
                <View
                  className={`py-2 px-5 rounded-full ${
                    value === option ? "bg-yellow-warm" : "bg-gray-100"
                  }`}
                >
                  <Text
                    className={`font-poppins text-lg items-center ${
                      value === option ? "text-black" : "text-gray-700"
                    }`}
                  >
                    {privacyLevelLabels[option] || option}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    />
  );

  return (
    <View className="flex-1 bg-feather-beige">
      <View className="flex flex-row p-6 gap-4 items-center border-b border-gray-200">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 rounded-full active:bg-gray-100"
        >
          <Ionicons name="arrow-back-outline" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="font-poppins text-xl font-semibold text-gray-800">
          Privacy settings
        </Text>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-500">Loading privacy settings...</Text>
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center mb-4">{error}</Text>
          <TouchableOpacity
            onPress={loadPrivacySettings}
            className="bg-yellow-warm px-6 py-3 rounded-full"
          >
            <Text className="font-poppins text-lg">Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-1">
          {renderPrivacyOption(
            "profileView",
            privacyLevels.all,
            "Who can see your profile"
          )}
          {renderPrivacyOption(
            "follow",
            privacyLevels.limited,
            "Who can follow you"
          )}
          {/* {renderPrivacyOption(
            "comments",
            privacyLevels.all,
            "Who can comment on your posts"
          )}
          {renderPrivacyOption(
            "likes_dislikes",
            privacyLevels.all,
            "Who can like or dislike your posts"
          )} */}
        </View>
      )}

      <Modal
        visible={showErrorModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowErrorModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white p-6 rounded-xl mx-6">
            <Text className="text-red-500 text-lg font-poppins mb-4">
              {error}
            </Text>
            <View className="flex-row justify-end gap-4">
              <TouchableOpacity
                onPress={() => setShowErrorModal(false)}
                className="px-4 py-2"
              >
                <Text className="text-gray-600 font-poppins">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setShowErrorModal(false);
                  loadPrivacySettings();
                }}
                className="bg-yellow-warm px-4 py-2 rounded-full"
              >
                <Text className="font-poppins">Retry</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default privacy;
