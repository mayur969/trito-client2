import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "@/hooks/useColorScheme";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

const TabLayout = () => {
  const colorScheme = useColorScheme();
  // const statusBarStyle = colorScheme === "dark" ? "dark" : "light";

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar backgroundColor="#FFFEFA" style="dark" />
      <Tabs
        screenOptions={{
          tabBarBackground: () => <View className="bg-feather-beige flex-1" />,
          tabBarIconStyle: {
            justifyContent: "center",
            alignItems: "center",
            flex: 1,
          },
          tabBarHideOnKeyboard: true,
          tabBarShowLabel: false,
          headerShown: false,
        }}
        initialRouteName="index"
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ focused }: { color: string; focused: boolean }) => (
              <Ionicons
                name={focused ? "home" : "home-outline"}
                size={28}
                color={focused ? "#FFDA3D" : "black"}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="(explore)"
          options={{
            title: "Explore",
            tabBarIcon: ({ focused }: { color: string; focused: boolean }) => (
              <Ionicons
                name={focused ? "search" : "search-outline"}
                size={28}
                color={focused ? "#FFDA3D" : "black"}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="(post)"
          options={{
            title: "Post",
            tabBarIcon: ({ focused }: { focused: boolean }) => (
              <Ionicons
                name={focused ? "add-circle" : "add-circle-outline"}
                size={28}
                color={focused ? "#FFDA3D" : "black"}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="(eventBook)"
          options={{
            title: "Archive",
            tabBarIcon: ({ focused }: { focused: boolean }) => (
              <MaterialCommunityIcons
                name={focused ? "notebook" : "notebook-outline"}
                size={28}
                color={focused ? "#FFDA3D" : "black"}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="(profile)"
          options={{
            title: "Profile",
            tabBarIcon: ({ focused }: { color: string; focused: boolean }) => (
              <Ionicons
                name={focused ? "person" : "person-outline"}
                size={28}
                color={focused ? "#FFDA3D" : "black"}
              />
            ),
          }}
        />
      </Tabs>
    </SafeAreaView>
  );
};

export default TabLayout;
