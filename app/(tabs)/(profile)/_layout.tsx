import useAuthStore from "@/store/authStore";
import { Stack } from "expo-router";
import NotLoggedIn from "@/screens/profileScreens/NotLoggedIn";

const ProfileTabLayout = () => {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);

  return isLoggedIn ? (
    <Stack
      initialRouteName="profile"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="profile" />
      <Stack.Screen name="profileMenu" />
      <Stack.Screen name="edit" />
      <Stack.Screen name="privacy" />
      <Stack.Screen name="support" />
    </Stack>
  ) : (
    <NotLoggedIn />
  );
};

export default ProfileTabLayout;
