import * as Location from "expo-location";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { FunctionComponent, useEffect } from "react";
import { View, Text, Image, TouchableOpacity, Alert } from "react-native";
import { dateToString, timeTostring } from "@/utils/transform";
import { useCountdown } from "@/hooks/useCountDown";
import { router } from "expo-router";
import { postApi } from "../../services/ApiService";
import { apiEndpoints } from "../../constants/endPoints";
import useGlobalStore from "@/store/globalStore";
import useAuthStore from "@/store/authStore";
import { isValidUrl } from "@/utils/validations";
import {
  getCurrentLocation,
  locationGrantAlert,
} from "@/lib/location/getUserLocation";
import Toast from "react-native-toast-message";

interface Destination {
  address: string;
  latitude: number;
  longitude: number;
}

interface HostUser {
  username: string;
  name: string;
  profileImg: string;
}

interface EventPostData {
  id: string | undefined;
  eventName: string;
  eventType: string;
  groupSize: number;
  groupComposition: string;
  destination: Destination;
  hostUser: HostUser;
  optOutDate: Date;
  departureDate: Date;
  members: number;
}

interface EventPost {
  status?: string;
  eventPostData: EventPostData;
}

type EventPostCardProps = {
  postData: EventPost;
  page?: "explore" | "upcoming" | "previous" | "details";
  onActionComplete?: () => void;
};

const EventPostCard: FunctionComponent<EventPostCardProps> = ({
  postData,
  page,
  onActionComplete,
}) => {
  const timeLeft = postData.eventPostData.optOutDate
    ? useCountdown(postData.eventPostData.optOutDate)
    : "";
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);

  const eventPostAction = async (action: string) => {
    if (!isLoggedIn) {
      router.push("/(auth)/signIn");
      return;
    }

    if (action === "leave") {
      Alert.alert("Leave Event", "Are you sure you want to leave this event?", [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Leave",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await postApi(
                apiEndpoints.eventPost.eventPostAction,
                { eventId: postData.eventPostData.id, action }
              );
              if (response.status === 200) {
                if (onActionComplete) {
                  onActionComplete();
                }
              }
            } catch (error: any) {
              Alert.alert(
                "Error",
                error.data?.message ||
                  "Failed to leave event. Please try again."
              );
            }
          },
        },
      ]);
      return;
    }

    try {
      let response;
      switch (action) {
        case "join":
          response = await postApi(apiEndpoints.eventPost.eventPostAction, {
            eventId: postData.eventPostData.id,
            action,
          });
          break;
        case "start":
          const { status } = await Location.getForegroundPermissionsAsync();
          if (status !== "granted") {
            locationGrantAlert();
            return;
          }
          const location = await getCurrentLocation();
          response = await postApi(apiEndpoints.eventPost.eventPostAction, {
            eventId: postData.eventPostData.id,
            action,
            location: {
              latitude: location.lat,
              longitude: location.lon,
            },
          });
          break;
        default:
          return;
      }

      if (response.status === 200) {
        if (action === "join") {
          Toast.show({
            type: "success",
            text1: "Join request sent successfully",
            position: "top",
          });
        }
        if (action === "start") {
          Toast.show({
            type: "success",
            text1: "Started the Event!",
            position: "top",
          });
        }
        if (onActionComplete) {
          onActionComplete();
        }
      }
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1:
          error.response?.data?.message ||
          "An error occurred. Please try again.",
        position: "top",
      });
    }
  };

  const now = new Date();
  const departure = new Date(postData.eventPostData.departureDate);
  const optout = new Date(postData.eventPostData.optOutDate);
  const fourHoursAfter = new Date(departure.getTime() + 4 * 60 * 60 * 1000);

  return (
    <View className="rounded-2xl bg-feather-beige shadow-md p-4 gap-4 border border-gray-100">
      {/* Host Info and Event Status */}
      <View className="flex w-full flex-row items-center mb-1">
        <TouchableOpacity
          onPress={() =>
            router.push(
              `/userProfile/${postData.eventPostData.hostUser.username}`
            )
          }
          className="flex-1 flex-row items-center"
        >
          <View className="h-14 w-14 bg-yellow-50 border-2 border-yellow-warm rounded-full overflow-hidden shadow-sm flex items-center justify-center">
            {postData.eventPostData.hostUser.profileImg &&
            isValidUrl(postData.eventPostData.hostUser.profileImg) ? (
              <Image
                source={{
                  uri: postData.eventPostData.hostUser.profileImg.toString(),
                }}
                className="h-full w-full"
                resizeMode="cover"
              />
            ) : (
              <MaterialCommunityIcons name="account" size={32} color="#888" />
            )}
          </View>
          <View className="ml-3 flex-1">
            <Text
              className="font-poppinsSemiBold text-sm text-gray-800"
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {postData.eventPostData.hostUser.username}
            </Text>
            <Text className="font-poppins text-xs text-gray-500">
              {postData.eventPostData.hostUser.name}
            </Text>
          </View>
        </TouchableOpacity>
        <View className="flex-1 items-end justify-center">
          {(() => {
            let bgClass = "bg-gray-100";
            let textClass = "text-gray-500";
            let content = postData.status;

            if (
              postData.status !== "requested" &&
              now < new Date(postData.eventPostData.optOutDate)
            ) {
              bgClass = "bg-yellow-50 border border-yellow-warm";
              textClass = "text-yellow-900";
              content = `${timeLeft} left to join`;
            }

            return (
              <View className={`px-4 py-2 rounded-full ${bgClass}`}>
                <Text
                  className={`font-poppinsSemiBold text-sm ${textClass} capitalize`}
                >
                  {content}
                </Text>
              </View>
            );
          })()}
        </View>
      </View>

      {/* Event name type and date time */}
      <View className="flex justify-center items-center pt-1">
        <View className="w-full">
          <Text
            className="text-xl font-poppinsSemiBold text-center text-gray-800"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {postData.eventPostData.eventName}
          </Text>
          <Text className="text-center font-poppins text-base text-gray-600 mt-1">
            {postData.eventPostData.eventType}
          </Text>
        </View>
        <View className="flex flex-row w-full justify-center items-center mt-3 gap-3">
          <View className="flex-row items-center bg-gray-100 px-3 py-2 rounded-full">
            <MaterialCommunityIcons name="calendar" size={16} color="#666" />
            <Text className="text-gray-700 ml-1 font-poppins">
              {dateToString(departure)}
            </Text>
          </View>
          <View className="flex-row items-center bg-gray-100 px-3 py-2 rounded-full">
            <MaterialCommunityIcons
              name="clock-outline"
              size={16}
              color="#666"
            />
            <Text className="text-gray-700 ml-1 font-poppins">
              {timeTostring(departure)}
            </Text>
          </View>
        </View>
      </View>

      <View className="flex flex-row justify-between items-center mt-1 pt-2 border-t border-gray-100">
        {/* Event member count */}
        <View className="flex-row items-center bg-yellow-50 px-3 py-2 rounded-full">
          <MaterialCommunityIcons
            name="account-group"
            size={16}
            color="#78350f"
          />
          <Text className="text-sm font-poppinsSemiBold text-yellow-900 ml-1 capitalize">
            {`${postData.eventPostData.members}/${postData.eventPostData.groupSize} ${postData.eventPostData.groupComposition}`}
          </Text>
        </View>

        {/* Event actions */}
        <View className="flex-row gap-2">
          {postData.status === "opted" && now < optout && (
            <TouchableOpacity
              onPress={() => eventPostAction("leave")}
              className="bg-red-warm rounded-full py-2 px-5 flex-row items-center shadow-sm"
            >
              <Text
                className="font-poppinsSemiBold text-feather-beige capitalize"
                style={{ includeFontPadding: false }}
              >
                leave
              </Text>
            </TouchableOpacity>
          )}
          {postData.status === "opted" &&
            departure < now &&
            now < fourHoursAfter && (
              <TouchableOpacity
                onPress={() => eventPostAction("start")}
                className="bg-green-warm rounded-full py-2 px-5 flex-row items-center shadow-sm"
              >
                <Text
                  className="font-poppinsSemiBold text-feather-beige capitalize"
                  style={{ includeFontPadding: false }}
                >
                  start
                </Text>
              </TouchableOpacity>
            )}
          {!postData.status && (
            <TouchableOpacity
              onPress={() => eventPostAction("join")}
              className="bg-green-warm rounded-full py-2 px-5 flex-row items-center shadow-sm"
            >
              <Text
                className="font-poppinsSemiBold text-feather-beige capitalize"
                style={{ includeFontPadding: false }}
              >
                join
              </Text>
            </TouchableOpacity>
          )}
          {page !== "details" && (
            <TouchableOpacity
              onPress={() =>
                router.push(`/eventDetails/${postData.eventPostData.id}`)
              }
              className="bg-yellow-warm rounded-full py-2 px-5 flex-row items-center shadow-sm"
            >
              <Text
                className="font-poppinsSemiBold text-feather-beige"
                style={{ includeFontPadding: false }}
              >
                Details
              </Text>
              <MaterialCommunityIcons
                name="chevron-right"
                size={18}
                color="white"
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

export default EventPostCard;
