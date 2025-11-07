import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Animated,
  Alert,
} from "react-native";
import useEventPostDetailsStore from "@/store/eventPostDetailsStore";
import { useRef, useEffect, useMemo, useState } from "react";
import useAuthStore from "@/store/authStore";
import {
  ApiError,
  getApi,
  handleApiError,
  postApi,
} from "@/services/ApiService";
import { apiEndpoints } from "@/constants/endPoints";
import { isValidUrl } from "@/utils/validations";
import { router } from "expo-router";

const Members = () => {
  const [joinRequests, setJoinRequests] = useState([]);
  const members = useEventPostDetailsStore((state) => state.members);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const eventId = useEventPostDetailsStore((state) => state.id);
  const currentUser = useAuthStore((state) => state.userInfo?.username);
  const status = useEventPostDetailsStore((state) => state.status);
  const chatGroup = useEventPostDetailsStore((state) => state.chatGroup);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const isMember = useMemo(() => {
    if (!currentUser || !members.length) return false;
    return members.some((member) => member.username === currentUser);
  }, [members, currentUser]);

  const fetchRequests = async () => {
    const url = apiEndpoints.eventPost.getEventRequests.replace(
      "{eventId}",
      eventId
    );

    try {
      const response = await getApi(url);

      if (response.status === 200) {
        setJoinRequests(response.data.data);
      }
    } catch (error) {}
  };

  const redirectToChat = ()=>{
    router.push({
      pathname: "/(chat)/[chat]",
      params: {chat: chatGroup},
    })
  }
  useEffect(() => {
    if (isLoggedIn && isMember) {
      fetchRequests();
    }
  }, [isLoggedIn, isMember]);

  const eventRequestAction = async (action: string, requestId: string) => {
    try {
      const url = apiEndpoints.eventPost.eventPostAction;
      const response = await postApi(url, { eventId, action, requestId });

      if (response.status === 200) {
        setJoinRequests(
          joinRequests.filter((request: any) => request.requestId !== requestId)
        );
      }
    } catch (error) {
      const errorMessage = handleApiError(error as ApiError);
      Alert.alert("Error", errorMessage);
    }
  };

  if (!members.length) {
    return (
      <View className="flex-1 items-center justify-center p-8 bg-gray-50">
        <MaterialCommunityIcons
          name="account-group"
          size={64}
          color="#94a3b8"
        />
        <Text className="text-xl font-semibold text-gray-700 mt-4">
          No Members Yet
        </Text>
        <Text className="text-gray-500 text-center mt-2">
          Be the first one to join this event!
        </Text>
      </View>
    );
  }

  return (
    <ScrollView className="bg-feather-beige">
      <View className="p-4">
        {/* chat group */}
        {isLoggedIn && isMember && (
          <TouchableOpacity onPress={redirectToChat} className="mb-6">
            <View className="flex flex-row justify-between p-4 items-center bg-yellow-warm rounded-full shadow-md border border-gray-100">
              <View className="flex flex-row gap-4 justify-center items-center flex-1">
                <Ionicons name="people" size={24} color="white" />
                <Text className="text-lg font-semibold text-feather-beige">
                  Event Chat Group
                </Text>
              </View>
              <Ionicons
                name="chevron-forward-outline"
                size={24}
                color="#FFFEFA"
              />
            </View>
          </TouchableOpacity>
        )}

        {/* Event join requests */}
        {isLoggedIn && joinRequests.length > 0 && (
          <View className="mb-6">
            <View className="flex-row items-center mb-4">
              <MaterialCommunityIcons
                name="account-clock"
                size={24}
                color="#64748b"
              />
              <Text className="text-lg font-semibold text-gray-700 ml-2">
                Pending Requests ({joinRequests.length})
              </Text>
            </View>

            <View className="space-y-3">
              {joinRequests.map((request: any) => (
                <View
                  key={request.requestId}
                  className="bg-white rounded-full shadow-md border border-gray-100 p-4"
                >
                  <View className="flex-row items-center">
                    <View className="h-14 w-14 bg-gray-50 border-2 border-gray-100 rounded-full overflow-hidden shadow-sm flex items-center justify-center">
                      {request.user.profileImg &&
                      isValidUrl(request.user.profileImg) ? (
                        <Image
                          source={{
                            uri: request.user.profileImg.toString(),
                          }}
                          className="h-full w-full"
                          resizeMode="cover"
                        />
                      ) : (
                        <MaterialCommunityIcons
                          name="account"
                          size={40}
                          color="#94a3b8"
                        />
                      )}
                    </View>
                    <View className="flex-1 ml-4">
                      <Text className="text-lg font-semibold text-gray-800">
                        {request.user.name}
                      </Text>
                      <Text className="text-sm text-gray-500">
                        @{request.user.username}
                      </Text>
                    </View>
                    <View className="flex-row gap-2">
                      <TouchableOpacity
                        onPress={() =>
                          eventRequestAction("accept", request.requestId)
                        }
                        className="rounded-full p-3 bg-green-50 border border-green-100 active:bg-green-100"
                      >
                        <Ionicons
                          name="checkmark-sharp"
                          size={20}
                          color="green"
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() =>
                          eventRequestAction("reject", request.requestId)
                        }
                        className="rounded-full p-3 bg-red-50 border border-red-100 active:bg-red-100"
                      >
                        <Ionicons name="close" size={20} color="red" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Members list header */}
        <View className="flex-row items-center mb-4">
          <MaterialCommunityIcons
            name="account-group"
            size={24}
            color="#64748b"
          />
          <Text className="text-lg font-semibold text-gray-700 ml-2">
            Members ({members.length})
          </Text>
        </View>

        {/* Members list */}
        {members.map((user, index) => (
          <Animated.View
            key={user.username}
            style={{
              opacity: fadeAnim,
              transform: [
                {
                  translateY: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [50, 0],
                  }),
                },
              ],
            }}
            className="mb-2"
          >
            <View className="flex flex-row justify-between p-3 items-center bg-white rounded-full shadow-md border border-gray-100">
              <TouchableOpacity onPress={()=> router.push(`/userProfile/${user.username}`)} className="flex flex-row gap-4 items-center flex-1">
                <View className="h-14 w-14 bg-gray-50 border-2 border-gray-100 rounded-full overflow-hidden shadow-sm flex items-center justify-center">
                  {user.profileImg && isValidUrl(user.profileImg) ? (
                    <Image
                      source={{
                        uri: user.profileImg.toString(),
                      }}
                      className="h-full w-full"
                      resizeMode="cover"
                    />
                  ) : (
                    <MaterialCommunityIcons
                      name="account"
                      size={40}
                      color="#94a3b8"
                    />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-lg font-semibold text-gray-800">
                    {user.name}
                  </Text>
                  <Text className="text-sm text-gray-500">
                    @{user.username}
                  </Text>
                </View>
              </TouchableOpacity>

              {status === "completed" && (
                <TouchableOpacity
                  className="bg-gray-100 p-3 rounded-full active:bg-gray-200"
                  style={{
                    elevation: 2,
                  }}
                >
                  <Ionicons
                    name="chatbubble-ellipses-outline"
                    size={24}
                    color="#64748b"
                  />
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>
        ))}
      </View>
    </ScrollView>
  );
};

export default Members;
