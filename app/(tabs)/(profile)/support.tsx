import { View, Text, TouchableOpacity, ScrollView, TextInput, Modal, ActivityIndicator, KeyboardAvoidingView, Platform, Linking } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { apiEndpoints } from "@/constants/endPoints";
import { ApiError, handleApiError, postApi } from "@/services/ApiService";
import Toast from "react-native-toast-message";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ReportFormData = {
  reportedUsername: string;
  category: string;
  description: string;
};

const categories = [
  "Child Safety Concern",
  "Harassment or Bullying",
  "Fake Profile",
  "Other",
];

const support = () => {
  const params = useLocalSearchParams();
  const reportedUsernameParam = params.reportedUsername as string | undefined;
  const insets = useSafeAreaInsets();
  
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<ReportFormData>({
    defaultValues: {
      reportedUsername: reportedUsernameParam || "",
      category: "",
      description: "",
    },
  });

  const selectedCategory = watch("category");

  // Update form when reportedUsername param changes
  useEffect(() => {
    if (reportedUsernameParam) {
      setValue("reportedUsername", reportedUsernameParam);
    }
  }, [reportedUsernameParam, setValue]);

  const handleEmailPress = () => {
    Linking.openURL("mailto:support@trito.app");
  };

  const onSubmit = async (data: ReportFormData) => {
    setIsSubmitting(true);
    try {



      const response = await postApi(apiEndpoints.support.reportUser, {
        reportedUsername: data.reportedUsername,
        category: data.category,
        description: data.description,
      });

      if (response.status === 200 || response.status === 201) {
        setShowSuccessModal(true);
        reset();
      }
    } catch (error) {
      const errorMessage = handleApiError(error as ApiError);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: errorMessage,
        position: "top",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-feather-beige"
    >
      <View className="flex flex-row p-6 gap-4 items-center border-b border-gray-200">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 rounded-full active:bg-gray-100"
        >
          <Ionicons name="arrow-back-outline" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="font-poppins text-xl font-semibold text-gray-800">
          Help and Support
        </Text>
      </View>

      <ScrollView 
        className="flex-1 px-6 py-8" 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
      >
        <View className="gap-6">
          {/* Email Support Section */}
          <View className="bg-white rounded-2xl shadow-md p-6">
            <View className="flex-row items-center mb-4">
              <View className="bg-blue-100 p-3 rounded-xl">
                <Ionicons name="mail-outline" size={24} color="#666" />
              </View>
              <Text className="text-xl ml-4 text-gray-800 font-semibold">
                Contact Us via Email
              </Text>
            </View>
            <Text className="text-gray-600 text-base leading-6 mb-4">
              Send us an email directly for any questions or support needs.
            </Text>
            <TouchableOpacity
              onPress={handleEmailPress}
              className="active:opacity-80"
            >
              <View className="flex flex-row justify-between items-center p-4 bg-green-50 rounded-xl border border-green-200">
                <View className="flex-row items-center">
                  <Ionicons name="mail" size={20} color="#22c55e" />
                  <Text className="text-base ml-3 text-green-700 font-medium">
                    support@trito.app
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#22c55e" />
              </View>
            </TouchableOpacity>
          </View>

          {/* Report Form Section */}
          <View className="bg-white rounded-2xl shadow-md p-6">
            <View className="flex-row items-center mb-6">
              <View className="bg-red-100 p-3 rounded-xl">
                <Ionicons name="flag-outline" size={24} color="#666" />
              </View>
              <Text className="text-xl ml-4 text-gray-800 font-semibold">
                Report a User
              </Text>
            </View>
            <Text className="text-gray-600 text-base leading-6 mb-6">
              Report inappropriate behavior or violations. All reports are reviewed by our team.
            </Text>

            {/* Username Field */}
            <View className="mb-4">
              <Text className="font-poppins text-sm text-gray-700 mb-2">
                Username of user you are reporting <Text className="text-red-500">*</Text>
              </Text>
              <Controller
                control={control}
                name="reportedUsername"
                rules={{
                  required: "Username is required",
                  minLength: {
                    value: 1,
                    message: "Username cannot be empty",
                  },
                }}
                render={({ field: { onChange, value } }) => (
                  <View>
                    <TextInput
                      className={`bg-gray-50 border ${
                        errors.reportedUsername ? "border-red-500" : "border-gray-300"
                      } rounded-xl px-4 py-3 text-gray-800 font-poppins`}
                      placeholder="Enter username"
                      placeholderTextColor="#9ca3af"
                      value={value}
                      onChangeText={onChange}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    {errors.reportedUsername && (
                      <Text className="text-red-500 text-sm mt-1 ml-1">
                        {errors.reportedUsername.message}
                      </Text>
                    )}
                  </View>
                )}
              />
            </View>

            {/* Category Dropdown */}
            <View className="mb-4">
              <Text className="font-poppins text-sm text-gray-700 mb-2">
                Category <Text className="text-red-500">*</Text>
              </Text>
              <Controller
                control={control}
                name="category"
                rules={{
                  required: "Please select a category",
                }}
                render={({ field: { onChange, value } }) => (
                  <View>
                    <TouchableOpacity
                      onPress={() => setShowCategoryModal(true)}
                      className={`bg-gray-50 border ${
                        errors.category ? "border-red-500" : "border-gray-300"
                      } rounded-xl px-4 py-3 flex-row justify-between items-center`}
                    >
                      <Text
                        className={`font-poppins ${
                          value ? "text-gray-800" : "text-gray-400"
                        }`}
                      >
                        {value || "Select a category"}
                      </Text>
                      <Ionicons
                        name="chevron-down-outline"
                        size={20}
                        color="#666"
                      />
                    </TouchableOpacity>
                    {errors.category && (
                      <Text className="text-red-500 text-sm mt-1 ml-1">
                        {errors.category.message}
                      </Text>
                    )}

                    {/* Category Modal */}
                    <Modal
                      visible={showCategoryModal}
                      transparent={true}
                      animationType="fade"
                      onRequestClose={() => setShowCategoryModal(false)}
                    >
                      <TouchableOpacity
                        className="flex-1 bg-black/50 justify-center items-center px-6"
                        activeOpacity={1}
                        onPress={() => setShowCategoryModal(false)}
                      >
                        <View className="bg-white rounded-2xl w-full max-w-sm">
                          <View className="p-4 border-b border-gray-200">
                            <Text className="font-poppins text-lg font-semibold text-gray-800">
                              Select Category
                            </Text>
                          </View>
                          <ScrollView className="max-h-80">
                            {categories.map((category) => (
                              <TouchableOpacity
                                key={category}
                                onPress={() => {
                                  onChange(category);
                                  setShowCategoryModal(false);
                                }}
                                className={`p-4 border-b border-gray-100 ${
                                  selectedCategory === category
                                    ? "bg-yellow-50"
                                    : "bg-white"
                                }`}
                              >
                                <View className="flex-row items-center justify-between">
                                  <Text
                                    className={`font-poppins text-base ${
                                      selectedCategory === category
                                        ? "text-gray-800 font-medium"
                                        : "text-gray-600"
                                    }`}
                                  >
                                    {category}
                                  </Text>
                                  {selectedCategory === category && (
                                    <Ionicons
                                      name="checkmark-circle"
                                      size={20}
                                      color="#FFE94E"
                                    />
                                  )}
                                </View>
                              </TouchableOpacity>
                            ))}
                          </ScrollView>
                          <TouchableOpacity
                            onPress={() => setShowCategoryModal(false)}
                            className="p-4 border-t border-gray-200"
                          >
                            <Text className="font-poppins text-center text-gray-600">
                              Cancel
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </TouchableOpacity>
                    </Modal>
                  </View>
                )}
              />
            </View>

            {/* Description Field */}
            <View className="mb-6">
              <Text className="font-poppins text-sm text-gray-700 mb-2">
                Detail description of concern <Text className="text-red-500">*</Text>
              </Text>
              <Controller
                control={control}
                name="description"
                rules={{
                  required: "Description is required",
                  minLength: {
                    value: 10,
                    message: "Description must be at least 10 characters",
                  },
                }}
                render={({ field: { onChange, value } }) => (
                  <View>
                    <TextInput
                      className={`bg-gray-50 border ${
                        errors.description ? "border-red-500" : "border-gray-300"
                      } rounded-xl px-4 py-3 text-gray-800 font-poppins`}
                      placeholder="Please provide details about your concern..."
                      placeholderTextColor="#9ca3af"
                      value={value}
                      onChangeText={onChange}
                      multiline
                      numberOfLines={6}
                      textAlignVertical="top"
                      style={{ minHeight: 120 }}
                    />
                    {errors.description && (
                      <Text className="text-red-500 text-sm mt-1 ml-1">
                        {errors.description.message}
                      </Text>
                    )}
                  </View>
                )}
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={isSubmitting}
              className={`bg-yellow-warm rounded-xl py-4 flex-row justify-center items-center ${
                isSubmitting ? "opacity-50" : "active:opacity-90"
              }`}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#1F2937" />
              ) : (
                <>
                  <Text className="font-poppins text-lg font-semibold text-gray-800">
                    Submit Report
                  </Text>
                  <Ionicons
                    name="send-outline"
                    size={20}
                    color="#1F2937"
                    style={{ marginLeft: 8 }}
                  />
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white p-6 rounded-xl mx-6 max-w-sm w-full">
            <View className="items-center mb-4">
              <View className="bg-green-100 p-3 rounded-full mb-3">
                <Ionicons name="checkmark-circle" size={48} color="#22c55e" />
              </View>
              <Text className="text-green-600 text-xl font-poppins font-semibold mb-2">
                Report Submitted
              </Text>
              <Text className="text-gray-600 text-center text-base">
                Thank you for your report. We will review it and take appropriate action.
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                setShowSuccessModal(false);
                router.back();
              }}
              className="bg-yellow-warm px-6 py-3 rounded-full mt-4"
            >
              <Text className="font-poppins text-center text-gray-800 font-medium">
                OK
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

export default support;
