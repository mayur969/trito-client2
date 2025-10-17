import useAuthStore from "@/store/authStore";
import { router, Stack } from "expo-router";
import { useEffect } from "react";

const SocialPostLayout = () => {

  const isLoggedIn = useAuthStore((state)=> state.isLoggedIn);

  useEffect(()=> {
    if(!isLoggedIn){
      router.replace("/signIn")
    }
  }, [isLoggedIn])


  return (
    <Stack
    initialRouteName="media"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="media" />
      <Stack.Screen name="caption" />
      <Stack.Screen name="edit" />
    </Stack>
  );
};

export default SocialPostLayout;
