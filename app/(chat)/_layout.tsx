import useAuthStore from "@/store/authStore";
import { router, Stack } from "expo-router";
import { useEffect } from "react";

const ChatLayout = () => {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);

  useEffect(() => {
    if (!isLoggedIn) {
      router.replace("/signIn");
    }
  }, [isLoggedIn]);

  return (
    <Stack
      initialRouteName="groups"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="groups" />
      <Stack.Screen name="[chat]" />
    </Stack>
  );
};

export default ChatLayout;
