import { View, Text } from "react-native";
import React, { useState } from "react";
import { useRouter, useSegments } from "expo-router";
import { PanGestureHandler, State } from "react-native-gesture-handler";
import EnhancedTabBar from "@/components/navigation/EnhancedTabBar";
import Upcoming from "./upcoming";
import Archive from "./archive";

const EventBookLayout = () => {
  const router = useRouter();
  const segments = useSegments();
  const [activeTab, setActiveTab] = useState("upcoming");

  const handleTabPress = (tabName: string) => {
    setActiveTab(tabName);
  };

  const handleSwipeGesture = (event: any) => {
    const { translationX, state } = event.nativeEvent;
    
    if (state === State.END) {
      const threshold = 50; // Minimum swipe distance
      
      if (translationX > threshold && activeTab === "archive") {
        // Swipe right - go to upcoming
        setActiveTab("upcoming");
      } else if (translationX < -threshold && activeTab === "upcoming") {
        // Swipe left - go to archive
        setActiveTab("archive");
      }
    }
  };

  // Create mock navigation object for EnhancedTabBar
  const mockNavigation = {
    navigate: (routeName: string) => handleTabPress(routeName),
    emit: () => ({ defaultPrevented: false })
  };

  // Create mock state for EnhancedTabBar
  const mockState = {
    index: activeTab === "upcoming" ? 0 : 1,
    routes: [
      { key: "upcoming", name: "upcoming" },
      { key: "archive", name: "archive" }
    ]
  };

  // Create mock descriptors for EnhancedTabBar
  const mockDescriptors = {
    upcoming: { options: { title: "Upcoming", tabBarLabel: "Upcoming" } },
    archive: { options: { title: "Archive", tabBarLabel: "Archive" } }
  };

  return (
    <View className="flex-1">
      <View className="bg-feather-beige px-6 pt-8 pb-2">
        <Text className="font-poppinsSemiBold text-2xl">Event Book</Text>
      </View>
      <EnhancedTabBar
        state={mockState}
        descriptors={mockDescriptors}
        navigation={mockNavigation}
      />
      <PanGestureHandler
        onHandlerStateChange={handleSwipeGesture}
        activeOffsetX={[-20, 20]}
      >
        <View className="flex-1">
          {activeTab === "upcoming" ? <Upcoming /> : <Archive />}
        </View>
      </PanGestureHandler>
    </View>
  );
};

export default EventBookLayout;
