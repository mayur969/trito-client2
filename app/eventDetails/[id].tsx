import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import Members from "./members";
import { Ionicons } from "@expo/vector-icons";
import BottomSheet, { BottomSheetRefProps } from "@/components/BottomSheet";
import EventInfo from "./eventInfo";
import { NavigationContainer } from "@react-navigation/native";
import { apiEndpoints } from "@/constants/endPoints";
import { getApi } from "@/services/ApiService";
import EventPostCard from "@/components/eventPostComponents/EventPostCard";
import useEventPostDetailsStore from "@/store/eventPostDetailsStore";
import { SafeAreaView } from "react-native-safe-area-context";
import React from "react";
import EnhancedTabBar from "@/components/navigation/EnhancedTabBar";

const Tab = createMaterialTopTabNavigator();


const TripDetails = () => {
  const navigation = useNavigation();
  const ref = useRef<BottomSheetRefProps>(null);
  const id = useLocalSearchParams().id as string;
  const status = useEventPostDetailsStore((state) => state.status);
  const eventName = useEventPostDetailsStore((state) => state.eventName);
  const eventType = useEventPostDetailsStore((state) => state.eventType);
  const groupSize = useEventPostDetailsStore((state) => state.groupSize);
  const groupComposition = useEventPostDetailsStore(
    (state) => state.groupComposition
  );
  const destination = useEventPostDetailsStore((state) => state.destination);
  const departureDate = useEventPostDetailsStore(
    (state) => state.departureDate
  );
  const optOutDate = useEventPostDetailsStore((state) => state.optOutDate);
  const members = useEventPostDetailsStore((state) => state.members);
  const hostUser = useEventPostDetailsStore((state) => state.hostUser);
  const setEventPostDetailsData = useEventPostDetailsStore(
    (state) => state.setEventPostDetailsData
  );
  const resetEventPostDetailsData = useEventPostDetailsStore(
    (state) => state.resetEventPostDetailsData
  );

  const onPress = useCallback(() => {
    const isActive = ref?.current?.isActive();
    if (isActive) {
      ref?.current?.scrollTo(0);
    } else {
      ref?.current?.scrollTo(-200);
    }
  }, []);

  const getPostDetails = async () => {
    try {
      const url = apiEndpoints.eventPost.getEventPostDetails.replace(
        "{postId}",
        id
      );

      const response = await getApi(url);

      if (response.status === 200) {
        const eventPostData = response.data;

        const formattedData = {
          id: eventPostData.id,
          status: eventPostData.userStatus,
          editAllowed: eventPostData.editAllowed,
          eventName: eventPostData.eventName,
          eventType: eventPostData.eventType,
          groupSize: eventPostData.groupSize,
          groupComposition: eventPostData.groupComposition,
          destination: {
            address: eventPostData.destination?.address || "",
            latitude: eventPostData.destination?.latitude || 0,
            longitude: eventPostData.destination?.longitude || 0,
          },
          departureDate: eventPostData.departureDate
            ? new Date(eventPostData.departureDate)
            : new Date(),
          optOutDate: eventPostData.optOutDate
            ? new Date(eventPostData.optOutDate)
            : new Date(),
          members: eventPostData.members || [],
          hostUser: {
            name: eventPostData.hostUser?.name || "",
            profileImg: eventPostData.hostUser?.profileImg || "",
            username: eventPostData.hostUser?.username || "",
          },
          meetingPoint: eventPostData?.meetingPoint,
          returnDate: eventPostData?.returnDate
            ? new Date(eventPostData.returnDate)
            : undefined,
          eventPlan: eventPostData?.eventPlan,
          transportMode: eventPostData?.transportMode || [""],
          chatGroup: eventPostData.chatGroup,
        };

        setEventPostDetailsData(formattedData);
      } else {
        Alert.alert("Error", "Could not load event details");
      }
    } catch (error) {
      Alert.alert("Error", "Could not load event details");
    }
  };

  useEffect(() => {
    getPostDetails();
  }, []);

  useEffect(() => {
    return () => {
      resetEventPostDetailsData();
    };
  }, []);

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => {
        return (
          <TouchableOpacity onPress={onPress}>
            <Ionicons name="ellipsis-horizontal" size={28} />
          </TouchableOpacity>
        );
      },
      headerTitle: "Event details",
    });
  }, [navigation]);

  return (
    <SafeAreaView className="flex-1 bg-feather-beige">
      <View className="bg-feather-beige px-4 mb-2">
        <EventPostCard
          page={"details"}
          postData={{
            status: status,
            eventPostData: {
              id: id,
              eventName: eventName,
              eventType: eventType,
              groupSize: groupSize,
              groupComposition: groupComposition || "",
              destination: {
                address: destination.address || "",
                latitude: destination.latitude,
                longitude: destination.longitude,
              },
              departureDate: departureDate
                ? new Date(departureDate)
                : new Date(),
              optOutDate: optOutDate ? new Date(optOutDate) : new Date(),
              members: members.length,
              hostUser: {
                name: hostUser.name,
                profileImg: hostUser.profileImg || "",
                username: hostUser.username,
              },
            },
          }}
          onActionComplete={getPostDetails}
        ></EventPostCard>
      </View>

      <NavigationContainer>
        <Tab.Navigator
          tabBar={(props) => <EnhancedTabBar {...props} />}
          screenOptions={{
            tabBarStyle: {
              justifyContent: "space-evenly",
              width: "100%",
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
          }}
        >
          <Tab.Screen name="Event Info" component={EventInfo} />
          <Tab.Screen name="Members" component={Members} />
        </Tab.Navigator>
      </NavigationContainer>

      {/* <BottomSheet ref={ref}>
        <View className="flex-1 bg-gray-100 py-4 px-8 gap-4">
          <View>
            <Text className="text-2xl text-gray-800">Edit</Text>
          </View>
          <View>
            <Text className="text-2xl text-gray-800">Share</Text>
          </View>
        </View>
      </BottomSheet> */}
    </SafeAreaView>
  );
};

export default TripDetails;
