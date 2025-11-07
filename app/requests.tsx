import { apiEndpoints } from "@/constants/endPoints";
import { getApi, postApi } from "@/services/ApiService";
import { isValidUrl } from "@/utils/validations";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Image,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface IUser {
  username: string;
  name: string;
  profileImg: string | null;
}

interface IRequest {
  reqId: string;
  user: IUser;
}

const requests = () => {
  const [requests, setRequests] = useState<IRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const url = apiEndpoints.user.getFriendRequests;

        const res = await getApi(url);

        if (res.status === 200) {
          setRequests(res.data.requests);
        }
      } catch (error) {
        console.error("Error fetching requests:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const requestAction = async (action: string, reqId: string) => {
    try {
      setProcessing(reqId);
      try {
        const url = apiEndpoints.user.profileActions;

        const res = await postApi(url, {
          action,
          reqId,
        });

        if (res.status === 200) {
          setRequests((prev) => prev.filter((req) => req.reqId !== reqId));
        }
      } catch (error) {}
    } catch (error) {
      console.error("Error processing request:", error);
    } finally {
      setProcessing(null);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-feather-beige">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#6b7280" />
          <Text className="text-gray-600 font-poppinsSemiBold mt-4">
            Loading requests...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-feather-beige">
      {/* Header */}
      <View className="px-6 py-4 border-b border-gray-100">
        <Text className="text-black font-poppinsSemiBold text-2xl">
          Friend Requests
        </Text>
        <Text className="text-gray-600 font-poppinsRegular text-sm mt-1">
          {requests.length} pending request{requests.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {/* Content */}
      <ScrollView
        className="flex-1 px-6 py-4"
        showsVerticalScrollIndicator={false}
      >
        {requests.length === 0 ? (
          <View className="flex-1 justify-center items-center py-20">
            <MaterialCommunityIcons
              name="account-multiple-outline"
              size={48}
              color="#9ca3af"
            />
            <Text className="text-gray-600 font-poppinsSemiBold text-lg text-center">
              No friend requests
            </Text>
          </View>
        ) : (
          <View className="space-y-4">
            {requests.map((request: any) => (
              <View
                key={request.reqId}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
              >
                <View className="p-5">
                  <View className="flex-row items-center">
                    {/* Profile Image */}
                    <View className="h-16 w-16 bg-gray-50 border-2 border-gray-100 rounded-full overflow-hidden shadow-sm flex items-center justify-center">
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

                    {/* User Info */}
                    <TouchableOpacity
                      onPress={() =>
                        router.push(`/userProfile/${request.user.username}`)
                      }
                      className="flex-1 ml-4"
                    >
                      <Text className="text-lg font-poppinsSemiBold text-gray-800">
                        {request.user.name}
                      </Text>
                      <Text className="text-sm font-poppinsRegular text-gray-500">
                        @{request.user.username}
                      </Text>
                      <Text className="text-xs font-poppinsRegular text-gray-400 mt-1">
                        Wants to be your friend
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* Action Buttons */}
                  <View className="flex-row gap-3 mt-4">
                    <TouchableOpacity
                      onPress={() =>
                        requestAction("friend-accept", request.reqId)
                      }
                      disabled={processing === request.reqId}
                      className="flex-1 flex-row items-center justify-center py-3 px-4 rounded-xl border bg-green-50 border-green-200 active:bg-green-100"
                    >
                      {processing === request.reqId ? (
                        <ActivityIndicator size="small" color="#10b981" />
                      ) : (
                        <>
                          <Ionicons
                            name="checkmark-sharp"
                            size={18}
                            color="#10b981"
                          />
                          <Text className="text-green-700 font-poppinsSemiBold text-sm ml-2">
                            Accept
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() =>
                        requestAction("friend-reject", request.reqId)
                      }
                      disabled={processing === request.reqId}
                      className={`flex-1 flex-row items-center justify-center py-3 px-4 rounded-xl border ${
                        processing === request.reqId
                          ? "bg-gray-100 border-gray-200"
                          : "bg-red-50 border-red-200 active:bg-red-100"
                      }`}
                    >
                      {processing === request.reqId ? (
                        <ActivityIndicator size="small" color="#ef4444" />
                      ) : (
                        <>
                          <Ionicons name="close" size={18} color="#ef4444" />
                          <Text className="text-red-700 font-poppinsSemiBold text-sm ml-2">
                            Decline
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default requests;
