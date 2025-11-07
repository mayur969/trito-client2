import CustomBtn from "@/components/CustomBtn";
import Ionicons from "@expo/vector-icons/Ionicons";;
import { router } from "expo-router";
import { FunctionComponent } from "react";
import { TouchableOpacity, Text, View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export const NotLoggedIn: FunctionComponent = () => {
  return (
    <SafeAreaView className="flex-1 bg-feather-beige px-6">
      <ScrollView className="flex-1">
        <View className="flex-1 py-10">
          {/* Top Section */}
          <View className="mb-8">
            <Text className="text-3xl font-bold text-gray-800 mb-4">
              You're not logged in
            </Text>
            <Text className="text-gray-500 text-lg leading-6 mb-8">
              Please login or create an account to access your profile and other
              features.
            </Text>
            <View className="items-center mt-8">
              <CustomBtn
                title="Login / Sign-up"
                style="bg-yellow-warm py-4 w-4/5 rounded-xl shadow-sm"
                textStyle="font-poppinsSemiBold text-base text-feather-beige"
                onPress={() => router.push("/signIn")}
              />
            </View>
          </View>

          <View className="bg-gray-50 rounded-2xl border my-4" />

          {/* Bottom Section */}
          <View className="mt-4">
            <TouchableOpacity
              onPress={() => router.push("/serviceTerms")}
              className="active:opacity-80"
            >
              <View className="flex flex-row justify-between items-center p-5 bg-white rounded-2xl shadow-md">
                <View className="flex-row items-center">
                  <View className="bg-gray-100 p-3 rounded-xl">
                    <Ionicons
                      name="document-text-outline"
                      size={22}
                      color="#666"
                    />
                  </View>
                  <Text className="text-lg ml-4 text-gray-800 font-medium">
                    Terms of Service
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default NotLoggedIn;
