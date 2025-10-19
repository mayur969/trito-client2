import {
  createMaterialTopTabNavigator,
} from "@react-navigation/material-top-tabs";
import { View, Text } from "react-native";
import Upcoming from "./upcoming";
import Archive from "./archive";
import { NavigationContainer } from "@react-navigation/native";
import React from "react";
import EnhancedTabBar from "@/components/navigation/EnhancedTabBar";

const Tab = createMaterialTopTabNavigator();


const EventBookLayout = () => {
  return (
    <NavigationContainer>
      <View className="bg-feather-beige px-6 pt-8 pb-2">
        <Text className="font-poppinsSemiBold text-2xl">Event Book</Text>
      </View>
      <Tab.Navigator 
        tabBar={(props) => <EnhancedTabBar {...props} />}
        screenOptions={{
          tabBarStyle: {
            justifyContent: "space-evenly",
            width: "100%",
            alignSelf: "center",
          },
          tabBarItemStyle: {
            flex: 1,
          },
          tabBarIndicatorStyle: {
            backgroundColor: "#FFE94E",
          },
          tabBarLabelStyle: {
            textTransform: "capitalize",
            margin: 0,
            textAlign: "center",
            fontWeight: "600",
            width: "100%",
          },
          tabBarContentContainerStyle: {
            justifyContent: "space-around",
          },
        }}>
        <Tab.Screen name="upcoming" component={Upcoming} />
        <Tab.Screen name="archive" component={Archive} />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export default EventBookLayout;
