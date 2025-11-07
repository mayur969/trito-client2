import { View, ActivityIndicator, Text, TouchableOpacity } from "react-native";
import { WebView } from "react-native-webview";
import { useEffect, useState } from "react";
import { getApi } from "@/services/ApiService";
import { apiEndpoints } from "@/constants/endPoints";
import { router } from "expo-router";
import Ionicons  from "@expo/vector-icons/Ionicons";
import { SafeAreaView } from "react-native-safe-area-context";

const PrivacyPolicyScreen = () => {
  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPolicy = async () => {
      try {
        const response = await getApi(apiEndpoints.privacyPolicy);
        setHtmlContent(response.data);
      } catch (error) {
        console.error("Failed to load ToS:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPolicy();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!htmlContent) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text>Failed to load Privacy policy.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-feather-beige">
      <View className="px-6 py-4 bg-feather-beige flex-row">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text className="font-poppinsSemiBold text-md text-black">
          Privacy Policy
        </Text>
      </View>
      <WebView
        originWhitelist={["*"]}
        source={{ html: htmlContent }}
        className="px-6 flex-1"
      />
    </SafeAreaView>
  );
};

export default PrivacyPolicyScreen;
