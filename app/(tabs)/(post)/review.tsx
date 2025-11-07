import CustomBtn from "@/components/CustomBtn";
import { apiEndpoints } from "@/constants/endPoints";
import { ApiError, handleApiError, postApi } from "@/services/ApiService";
import useEventPostStore from "@/store/eventPostStore";
import { dateToString, timeTostring } from "@/utils/transform";
import Ionicons from "@expo/vector-icons/Ionicons";;
import { CommonActions } from "@react-navigation/native";
import { router, useNavigation } from "expo-router";
import { useState } from "react";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import MapPopupModal from "@/components/modals/MapPopupModal";

const Review = () => {
  const navigation = useNavigation();
  const eventData = useEventPostStore.getState();
  const insets = useSafeAreaInsets();
  const [isMapVisible, setMapVisible] = useState(false);

  const createPost = async () => {
    const postData = {
      eventName: eventData.eventName,
      eventType: eventData.eventType,
      groupSize: eventData.groupSize,
      groupComposition: eventData.groupComposition,
      optOutDate: eventData.optOutDate,
      departureDate: eventData.departureDate,
      destination: {
        address: eventData.destination.address || "",
        latitude: eventData.destination.latitude,
        longitude: eventData.destination.longitude,
      },
    };

    try {
      const response = await postApi(
        apiEndpoints.eventPost.createEventPost,
        postData
      );

      if (response.status !== 200) {
        throw new Error("Failed to create post");
      }

      eventData.resetEventPostData();
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "(tabs)" }],
        })
      );
    } catch (error) {
      const errorMessage = handleApiError(error as ApiError);
      Alert.alert("Error", errorMessage);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-feather-beige">
      <ScrollView
        className="flex-1 bg-feather-beige gap-4 p-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 50 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex flex-row gap-4 pb-4 items-center">
          <TouchableOpacity
            onPress={() => router.back()}
            className="p-2 rounded-full active:bg-gray-100"
          >
            <Ionicons name="arrow-back-outline" size={24} color="#333" />
          </TouchableOpacity>
          <Text className="font-poppins text-xl font-semibold text-gray-800">
            Review your event post
          </Text>
        </View>

        <View className="flex gap-6">
          {/* Info Cards */}
          {[
            { label: "Event Name", value: eventData.eventName },
            { label: "Event Type", value: eventData.eventType },
            { label: "Squad Setup", value: eventData.groupComposition },
            {
              label: "Group Headcount",
              value: `${eventData.groupSize} members`,
            },
          ].map((item, index) => (
            <View key={index} className="bg-white rounded-xl p-5 shadow-md">
              <Text className="font-poppins text-gray-500 text-sm">
                {item.label}
              </Text>
              <Text className="font-poppins mt-2 text-gray-900 text-lg font-semibold capitalize">
                {item.value}
              </Text>
            </View>
          ))}

          {/* Destination */}
          <View className="bg-white rounded-xl p-5 shadow-md">
            <Text className="font-poppins text-gray-500 text-sm mb-2">
              Destination
            </Text>
            <View className="flex-row justify-between items-center">
              <Text className="font-poppins text-gray-900 text-lg flex-1 pr-2">
                {eventData.destination.address
                  ? eventData.destination.address
                  : `${eventData.destination.latitude.toFixed(
                      3
                    )}, ${eventData.destination.longitude.toFixed(3)}`}
              </Text>
              <TouchableOpacity
                className="bg-yellow-warm p-3 rounded-full"
                onPress={() => setMapVisible(true)}
              >
                <Ionicons name="location" size={24} color="white" />
              </TouchableOpacity>
            </View>
            <MapPopupModal
              visible={isMapVisible}
              onClose={() => setMapVisible(false)}
              coordinates={{
                latitude: eventData.destination.latitude,
                longitude: eventData.destination.longitude,
              }}
            />
          </View>

          {/* Dates */}
          <View className="flex-row gap-4">
            {/* Departure */}
            <View className="flex-1 bg-white rounded-xl p-5 shadow-md">
              <Text className="font-poppins text-gray-500 text-sm mb-1">
                Heading Out At
              </Text>
              <Text className="font-poppins text-gray-900 text-lg">
                {eventData.departureDate
                  ? dateToString(eventData.departureDate)
                  : "N/A"}
              </Text>
              <Text className="font-poppins text-gray-900 text-lg">
                {eventData.departureDate
                  ? timeTostring(eventData.departureDate)
                  : "N/A"}
              </Text>
            </View>

            {/* Opt-Out */}
            <View className="flex-1 bg-white rounded-xl p-5 shadow-md">
              <Text className="font-poppins text-gray-500 text-sm mb-1">
                Cancel Until
              </Text>
              <Text className="font-poppins text-gray-900 text-lg">
                {eventData.optOutDate
                  ? dateToString(eventData.optOutDate)
                  : "N/A"}
              </Text>
              <Text className="font-poppins text-gray-900 text-lg">
                {eventData.optOutDate
                  ? timeTostring(eventData.optOutDate)
                  : "N/A"}
              </Text>
            </View>
          </View>

          {/* Continue Button */}
          <CustomBtn
            title="Create Event"
            style="bg-yellow-warm items-center mx-4 py-3 rounded-full"
            textStyle="font-poppinsSemiBold text-base text-feather-beige"
            onPress={createPost}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Review;
