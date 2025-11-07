import { apiEndpoints } from "@/constants/endPoints";
import ProfilePage from "@/screens/profileScreens/ProfilePage";
import { getApi } from "@/services/ApiService";
import useAuthStore from "@/store/authStore";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState, useCallback } from "react";
import { ActivityIndicator, View, Text, TouchableOpacity } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SafeAreaView } from "react-native-safe-area-context";

interface UserInfo {
  name: string;
  username: string;
  bio: string;
  profileImg: string | null; // Changed from URL to string
  userPosts: number;
  friends: number;
  followers: number;
  following: number;
  isFriend: boolean;
  isFollower: boolean;
  isInConnects: boolean;
  isBlocked: boolean;
  friendRequestPermission: boolean;
  followRequestPermission: boolean;
  profileViewPermission: boolean;
}

interface ApiResponse {
  status: number;
  data?: {
    data: any;
  };
}

const UserProfile = () => {
  const userName = useLocalSearchParams().username as string;
  const loggedInUsername = useAuthStore((state) => state.userInfo?.username);

  const [isBlockedByUser, setIsBlockedByUser] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userData, setUserData] = useState<UserInfo | null>(null);

  const getUserData = useCallback(async () => {
    if (!userName) {
      setError("Username is required");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setIsBlockedByUser(false);

    const url = apiEndpoints.user.userProfile.replace("{userName}", userName);

    try {
      const response: ApiResponse = await getApi(url);

      if (response.status === 200 && response.data?.data) {
        const userResData = response.data.data;
        setUserData({
          name: userResData.name || "",
          username: userResData.username || "",
          bio: userResData.bio || "",
          profileImg: userResData.profileImg || null,
          userPosts: userResData.posts || 0,
          friends: userResData.friends || 0,
          followers: userResData.followers || 0,
          following: userResData.following || 0,
          isFriend: userResData.isFriend || false,
          isFollower: userResData.isFollower || false,
          isInConnects: userResData.isInConnects || false,
          isBlocked: userResData.isBlocked || false,
          friendRequestPermission: userResData.friendRequestPermission || false,
          followRequestPermission: userResData.followRequestPermission || false,
          profileViewPermission: userResData.profileViewPermission || false,
        });
      } else {
        setError("Invalid response from server");
      }
    } catch (err: any) {
      const status = err?.response?.status || err?.status;

      if (status === 403) {
        setIsBlockedByUser(true);
      } else if (status === 404) {
        setError("User not found");
      } else if (status === 401) {
        setError("Authentication required");
      } else {
        setError("Failed to load user profile");
      }
    } finally {
      setIsLoading(false);
    }
  }, [userName]);

  useEffect(() => {
    if (!userName) {
      setError("Username parameter is missing");
      setIsLoading(false);
      return;
    }

    // Redirect if viewing own profile
    if (userName === loggedInUsername) {
      router.replace("/(tabs)/(profile)/profile");
      return;
    }

    getUserData();
  }, [userName, loggedInUsername]);

  // Handle error state
  if (error) {
    return (
      <View className="flex-1 justify-center items-center px-5">
        <Text className="text-center text-base text-gray-600">{error}</Text>
      </View>
    );
  }

  // Handle loading state
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Handle blocked state
  if (isBlockedByUser) {
    return (
      <View className="flex-1 justify-center items-center bg-feather-beige px-5">
        <View className="items-center mb-6 w-full">
          <View className="bg-red-100 rounded-full p-4 mb-4">
            <MaterialIcons name="block" size={48} color="#EF4444" />
          </View>
          <Text className="text-center text-2xl font-poppinsSemiBold text-red-600 mb-2">
            Access Denied
          </Text>
          <Text className="text-center text-base font-poppins text-gray-600 mb-4">
            This user has blocked you. You cannot view their profile.
          </Text>
          <TouchableOpacity
            className="bg-red-500 px-6 py-2 rounded-full mt-2"
            onPress={() => router.back()}
          >
            <Text className="text-black font-poppinsSemiBold">Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!userData) return null;

  return (
    <SafeAreaView className="flex-1 bg-feather-beige">
      <ProfilePage profile="searched" user={userData} />
    </SafeAreaView>
  );
};

export default UserProfile;
