import ProfilePage from "@/screens/profileScreens/ProfilePage";
import { SimpleLineIcons } from "@expo/vector-icons";
import { View, Text, TouchableOpacity } from "react-native";
import { router, useFocusEffect } from "expo-router";
import useUserStore from "@/store/userStore";
import { apiEndpoints } from "@/constants/endPoints";
import { getApi } from "@/services/ApiService";
import { useCallback, useEffect } from "react";

const Profile = () => {
  const setUserData = useUserStore((state) => state.setUserData);
  const name = useUserStore((state) => state.name);
  const username = useUserStore((state) => state.username);
  const bio = useUserStore((state) => state.bio);
  const profileImg = useUserStore((state) => state.profileImg);
  const posts = useUserStore((state) => state.posts);
  const friends = useUserStore((state) => state.friends);
  const followers = useUserStore((state) => state.followers);
  const following = useUserStore((state) => state.following);
  const resetUserData = useUserStore((state) => state.resetUserData);

  const getUserData = useCallback(async () => {
    const url = apiEndpoints.user.userProfile.replace("/{userName}", "");

    try {
      resetUserData();

      const response = await getApi(url);

      if (response.status === 200 && response.data?.data) {
        const userData = response.data.data;

        setUserData({
          name: userData.name,
          username: userData.username,
          gender: userData.gender,
          dob: new Date(userData.dob),
          profileImg: userData.profileImg || null,
          bio: userData.bio,
          email: userData.email,
          phone: userData.phone,
          posts: userData.posts,
          friends: userData.friends,
          followers: userData.followers,
          following: userData.following,
        });
      }
    } catch (err) {
    }
  }, [resetUserData, setUserData]);

  useFocusEffect(
    useCallback(() => {
      getUserData();
    }, [getUserData])
  );

  return (
    <View className="flex-1 bg-feather-beige">
      <View className="items-end px-6 pt-6">
        <TouchableOpacity
          onPress={() => router.push("/profileMenu")}
        >
          <SimpleLineIcons name="menu" size={24} />
        </TouchableOpacity>
      </View>
      <ProfilePage
        profile="loggedIn"
        user={{
          name,
          username,
          bio,
          profileImg,
          userPosts: posts,
          friends,
          followers,
          following,
        }}
      />
    </View>
  );
};

export default Profile;
