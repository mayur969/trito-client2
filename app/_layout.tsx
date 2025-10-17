import "react-native-reanimated";
import "expo-router/entry";
import { useFonts } from "expo-font";
import { router, Stack, usePathname } from "expo-router";
import { Alert, AppState, AppStateStatus, Linking, Platform, View } from "react-native";
import * as Location from "expo-location";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef, useState } from "react";
import "../app.css";

import { useColorScheme } from "@/hooks/useColorScheme";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import useAuthStore from "@/store/authStore";
import useGlobalStore from "@/store/globalStore";
import {
  getCurrentLocation,
  locationGrantAlert,
} from "@/lib/location/getUserLocation";
import { retryPendingUploads } from "@/lib/upload/backgroundUpload";
import Toast from "react-native-toast-message";
import { toastConfig } from "@/components/ToastConfig";

SplashScreen.preventAutoHideAsync();

const RootLayout = () => {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const pathname = usePathname();
  const [loaded] = useFonts({
    Poppins: require("../assets/fonts/Poppins-Regular.ttf"),
    PoppinsSemiBold: require("../assets/fonts/Poppins-SemiBold.ttf"),
    PoppinsBold: require("../assets/fonts/Poppins-Bold.ttf"),
  });
  const setLocation = useGlobalStore((state) => state.setGlobalState);
  const appState = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const prepare = async () => {
      if (loaded) {
        await SplashScreen.hideAsync();

        if (!isLoggedIn && pathname !== "/signIn") {
          router.push("/signIn");
        }
      }
    };
    prepare();
  }, [loaded, isLoggedIn]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      async (nextAppState) => {
        if (
          appState.current.match(/inactive|background/) &&
          nextAppState === "active"
        ) {
          await retryPendingUploads(); 
        }

        appState.current = nextAppState;
      }
    );

    retryPendingUploads();

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        locationGrantAlert();
        return;
      }

      const location = await getCurrentLocation();
      setLocation({
        location,
      });
    })();
  }, []);

  if (!loaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View className="flex-1 font-poppins">
        <Stack
          screenOptions={{
            statusBarStyle: "dark",
            headerShown: false
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen
            name="eventDetails/[id]"
            // options={{
            //   headerShadowVisible: false,
            //   headerTitle: "",
            // }}
          />
          <Stack.Screen
            name="userProfile/[username]"
            // options={{
            //   headerShadowVisible: false,
            //   headerTitle: "",
            // }}
          />
          <Stack.Screen name="serviceTerms" />
          <Stack.Screen name="privacyPolicy" />
          <Stack.Screen
            name="(socialPost)"
            options={{
              animation: "slide_from_left",
            }}
          />
          <Stack.Screen
            name="(chat)"
            options={{
              animation: "slide_from_right",
            }}
          />
          <Stack.Screen
            name="requests"
            options={{
              animation: "slide_from_right",
            }}
          />
        </Stack>
      </View>
      <Toast config={toastConfig} position="top" topOffset={60} />
    </GestureHandlerRootView>
  );
};

export default RootLayout;
