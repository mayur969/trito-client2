import useAuthStore from "@/store/authStore";
import { Stack } from "expo-router";
import NotLoggedIn from "@/screens/profileScreens/NotLoggedIn";
import { NavigationContainer } from "@react-navigation/native";

const ProfileTabLayout = () => {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);

  return isLoggedIn ? (
    <NavigationContainer>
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
      </Stack>
    </NavigationContainer>
  ) : (
    <NotLoggedIn />
  );
};

export default ProfileTabLayout;
