import { View, Text, TouchableOpacity, Modal } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";;
import { router } from "expo-router";
import useAuthStore from "@/store/authStore";
import { ApiError, handleApiError, postApi } from "@/services/ApiService";
import { apiEndpoints } from "@/constants/endPoints";
import { useState } from "react";

const profileMenu = () => {
  const [apiError, setApiError] = useState<string>("");
  const [showErrorModal, setShowErrorModal] = useState(false);

  const handleLogout = async () => {
    try {
      const response = await postApi(apiEndpoints.auth.logout, {});

      if (response.status === 200) {
        useAuthStore.getState().logout();
        router.replace("/(auth)/signIn");
      }
    } catch (error) {
      const errorMessage = handleApiError(error as ApiError);
      setApiError(errorMessage);
      setShowErrorModal(true);
    }
  };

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
          Account and settings
        </Text>
      </View>

      <View className="flex px-6 py-8 gap-6">
        <TouchableOpacity
          onPress={() => router.push("/edit")}
          className="active:opacity-80"
        >
          <View className="flex flex-row justify-between items-center p-5 bg-white rounded-2xl shadow-md">
            <View className="flex-row items-center">
              <View className="bg-yellow-100 p-3 rounded-xl">
                <Ionicons name="person-outline" size={22} color="#666" />
              </View>
              <Text className="text-lg ml-4 text-gray-800 font-medium">
                Your Account
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/privacy")}
          className="active:opacity-80"
        >
          <View className="flex flex-row justify-between items-center p-5 bg-white rounded-2xl shadow-md">
            <View className="flex-row items-center">
              <View className="bg-blue-100 p-3 rounded-xl">
                <Ionicons name="shield-outline" size={22} color="#666" />
              </View>
              <Text className="text-lg ml-4 text-gray-800 font-medium">
                Privacy settings
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/privacyPolicy")}
          className="active:opacity-80"
        >
          <View className="flex flex-row justify-between items-center p-5 bg-white rounded-2xl shadow-md">
            <View className="flex-row items-center">
              <View className="bg-gray-100 p-3 rounded-xl">
                <Ionicons name="document-text-outline" size={22} color="#666" />
              </View>
              <Text className="text-lg ml-4 text-gray-800 font-medium">
                Privacy policy
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/serviceTerms")}
          className="active:opacity-80"
        >
          <View className="flex flex-row justify-between items-center p-5 bg-white rounded-2xl shadow-md">
            <View className="flex-row items-center">
              <View className="bg-gray-100 p-3 rounded-xl">
                <Ionicons name="document-text-outline" size={22} color="#666" />
              </View>
              <Text className="text-lg ml-4 text-gray-800 font-medium">
                Terms of Service
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/support")}
          className="active:opacity-80"
        >
          <View className="flex flex-row justify-between items-center p-5 bg-white rounded-2xl shadow-md">
            <View className="flex-row items-center">
              <View className="bg-green-100 p-3 rounded-xl">
                <Ionicons name="help-circle-outline" size={22} color="#666" />
              </View>
              <Text className="text-lg ml-4 text-gray-800 font-medium">
                Help and Support
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleLogout}
          className="active:opacity-80 mt-auto"
        >
          <View className="flex flex-row justify-between items-center p-5 bg-white rounded-2xl shadow-md">
            <View className="flex-row items-center">
              <View className="bg-red-100 p-3 rounded-xl">
                <Ionicons name="log-out-outline" size={22} color="#dc2626" />
              </View>
              <Text className="text-lg ml-4 text-red-600 font-medium">
                Logout
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      <Modal
        visible={showErrorModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowErrorModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white p-6 rounded-xl mx-6">
            <View className="flex-row items-center mb-4">
              <View className="bg-red-100 p-2 rounded-full mr-3">
                <Ionicons name="alert-circle-outline" size={24} color="#dc2626" />
              </View>
              <Text className="text-red-600 text-lg font-poppins font-semibold">
                Error
              </Text>
            </View>
            <Text className="text-gray-700 mb-6">{apiError}</Text>
            <View className="flex-row justify-end">
              <TouchableOpacity
                onPress={() => setShowErrorModal(false)}
                className="bg-yellow-warm px-6 py-2 rounded-full"
              >
                <Text className="font-poppins">OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default profileMenu;
