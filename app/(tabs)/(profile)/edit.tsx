import DateTimePickerComponent from "@/components/DateTimePicker";
import CameraModal from "@/components/modals/CameraModal";
import { apiEndpoints } from "@/constants/endPoints";
import { patchApi } from "@/services/ApiService";
import useUserStore from "@/store/userStore";
import { dateToString } from "@/utils/transform";
import Feather from "@expo/vector-icons/Feather";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import axios from "axios";
import Toast from "react-native-toast-message";

const edit = () => {
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [showCameraModal, setshowCameraModal] = useState<boolean>(false);
  const [isEditingBio, setIsEditingBio] = useState<boolean>(false);
  const [hasChanged, setHasChanged] = useState<boolean>(false);
  const [profileImgData, setProfileImgData] = useState<{
    asset: { uri: string; type: string; size: number };
  } | null>(null);
  const bioInputRef = useRef<TextInput>(null);
  const name = useUserStore((state) => state.name);
  const userName = useUserStore((state) => state.username);
  const bio = useUserStore((state) => state.bio);
  const profileImg = useUserStore((state) => state.profileImg);
  const email = useUserStore((state) => state.email);
  const phone = useUserStore((state) => state.phone);
  const dob = useUserStore((state) => state.dob);
  const gender = useUserStore((state) => state.gender);
  const setUserData = useUserStore((state) => state.setUserData);

  const handleDateChange = (newDate: Date) => {
    setShowDatePicker(false);
    setUserData({ dob: newDate });
    setHasChanged(true);
  };

  const handleChange = (field: string, value: string): void => {
    if (field === "bio") {
      setUserData({ bio: value });
      setHasChanged(true);
    }
  };

  const updateProfileDetails = async (): Promise<boolean> => {
     
    if (!dob) {
    Toast.show({ type: "error", text1: "Date of birth is required", position: "top" });
    return false;
  }
    const dobDate = new Date(dob);
    const today = new Date();
    const age =
      today.getFullYear() -
      dobDate.getFullYear() -
      (today <
      new Date(today.getFullYear(), dobDate.getMonth(), dobDate.getDate())
        ? 1
        : 0);

    if (isNaN(dobDate.getTime())) {
      Toast.show({
        type: "error",
        text1: "Invalid date format",
        position: "top",
      });
      return false;
    } else if (age < 18) {
      Toast.show({
        type: "error",
        text1: "You must be at least 18 years old",
        position: "top",
      });
      return false;
    }

    try {
      const response = await patchApi(apiEndpoints.user.editProfile, {
        profileImg: profileImgData
          ? {
              fileType: profileImgData.asset.type,
              size: profileImgData.asset.size,
            }
          : undefined,
        bio,
        dob,
      });

      // If we have profile image data and received a signed URL, upload the image
      if (profileImgData && response.data?.signedUrl) {
        try {
          const imageResponse = await axios.get(profileImgData.asset.uri, {
            responseType: "blob",
          });

          const blob = await imageResponse.data;

          const contentType = profileImgData.asset.type || "image/jpeg";

          // Upload to S3 using signed URL with proper headers
          const uploadResponse = await fetch(response.data.signedUrl, {
            method: "PUT",
            headers: {
              "Content-Type": contentType,
            },
            body: blob,
          });

          if (!uploadResponse.ok) {
            throw new Error(
              `Upload failed with status ${uploadResponse.status}`
            );
          }
        } catch (uploadError) {
          await patchApi(apiEndpoints.user.editProfile, {
            removeProfileImg: true,
          });
        }
      }

      Toast.show({
        type: "success",
        text1: "Profile updated successfully",
        position: "top",
      });
      return true;

    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Failed to update profile",
        text2: error.message,
        position: "top",
      });
      return false;
    }
  };

  return (
    <View className="flex-1 bg-white">
      <View className="flex-row px-6 py-4 items-center justify-between">
        <View className="flex-row items-center bg-feather-beige">
          <TouchableOpacity
            onPress={() => router.back()}
            className="p-2 rounded-full bg-gray-50"
          >
            <Ionicons name="arrow-back-outline" size={24} color="#333" />
          </TouchableOpacity>
          <Text className="font-poppins text-xl font-semibold text-gray-800 ml-4">
            Edit Profile
          </Text>
        </View>
        {hasChanged && (
          <View className="px-4 py-1.5 rounded-full shadow-md bg-yellow-warm">
            <TouchableOpacity
              onPress={async () => {
                const success = await updateProfileDetails();
                if (success) {
                  router.back();
                }
              }}
            >
              <Text
                className="text-feather-beige font-poppins shadow-md text-lg"
                style={{ includeFontPadding: false }}
              >
                Save
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      <ScrollView className="p-6">
        {/* Profile Image & Name */}
        <View className="flex flex-row items-center mb-8">
          <View className="relative w-28 h-28 items-center justify-center">
            <View className="h-24 w-24 bg-gray-50 rounded-full overflow-hidden shadow-sm">
              {profileImg ? (
                <Image
                  source={{ uri: profileImg.toString() }}
                  style={{ width: "100%", height: "100%" }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="h-full w-full items-center justify-center bg-gray-100">
                  <Ionicons name="person" size={40} color="#999" />
                </View>
              )}
            </View>
            <TouchableOpacity
              onPress={() => {
                setshowCameraModal(true);
              }}
              className="absolute bottom-1 right-1 bg-yellow-warm p-2.5 rounded-full shadow-md"
            >
              <Feather name="edit-3" size={18} color="#333" />
            </TouchableOpacity>
          </View>

          <View className="ml-4">
            <Text className="font-poppins text-xl font-semibold text-gray-900">
              {userName}
            </Text>
            <Text className="font-poppins text-base text-gray-500">{name}</Text>
          </View>
        </View>

        {/* Bio */}
        <View className="mb-6">
          <Text className="font-poppins text-base text-gray-500 mb-2">Bio</Text>
          <View className="flex-row items-start bg-gray-50 rounded-xl p-3">
            <TextInput
              ref={bioInputRef}
              multiline
              numberOfLines={3}
              value={bio}
              className="flex-1 text-base text-gray-800 mr-2"
              editable={isEditingBio}
              onChangeText={(text) => handleChange("bio", text)}
              onBlur={() => setIsEditingBio(false)}
              placeholder="Write something about yourself..."
              placeholderTextColor="#999"
            />
            <TouchableOpacity
              onPress={() => {
                setIsEditingBio(true);
                setHasChanged(true);
                setTimeout(() => {
                  bioInputRef.current?.focus();
                }, 100);
              }}
              className="p-2 rounded-xl bg-yellow-warm shadow-sm"
            >
              <Feather name="edit-3" size={18} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Email */}
        {email && (
          <View className="mb-6">
            <Text className="font-poppins text-base text-gray-500 mb-2">
              Email
            </Text>
            <View className="bg-gray-50 p-4 rounded-xl">
              <Text className="font-poppins text-base text-gray-800">
                {email}
              </Text>
            </View>
          </View>
        )}

        {/* Phone */}
        {phone && (
          <View className="mb-6">
            <Text className="font-poppins text-base text-gray-500 mb-2">
              Phone
            </Text>
            <View className="bg-gray-50 p-4 rounded-xl">
              <Text className="font-poppins text-base text-gray-800">
                {phone}
              </Text>
            </View>
          </View>
        )}

        {/* DOB */}
        <View className="mb-6">
          <Text className="font-poppins text-base text-gray-500 mb-2">
            Date of birth
          </Text>
          <View className="flex-row bg-gray-50 p-4 rounded-xl items-center">
            <Text className="font-poppins text-base text-gray-800 flex-1">
              {dob ? dateToString(dob) : "Not set"}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setShowDatePicker(true);
                setHasChanged(true);
              }}
              className="p-2 rounded-xl bg-yellow-warm shadow-sm"
            >
              <Feather name="edit-3" size={18} />
            </TouchableOpacity>
          </View>
          <DateTimePickerComponent
            show={showDatePicker}
            mode="date"
            display="spinner"
            onDateChange={handleDateChange}
            initialDate={
              new Date(new Date().setFullYear(new Date().getFullYear() - 18))
            }
          />
        </View>

        {/* Gender */}
        <View className="mb-6">
          <Text className="font-poppins text-base text-gray-500 mb-2">
            Gender
          </Text>
          <View className="bg-gray-50 p-4 rounded-xl">
            <Text className="font-poppins text-base text-gray-800">
              {gender || "Not specified"}
            </Text>
          </View>
        </View>
      </ScrollView>

      <CameraModal
        visible={showCameraModal}
        onClose={() => setshowCameraModal(false)}
        mediaTypes="images"
        allowsMultiple={false}
        aspectRatio={[1, 1]}
        onMediaSelected={(assets) => {
          if (assets?.length > 0) {
            const asset = assets[0];
            setUserData({
              profileImg: asset.uri,
            });
            setProfileImgData({
              asset: {
                uri: asset.uri,
                type: asset.type,
                size: asset.size,
              },
            });
            setHasChanged(true);
          }
        }}
      />
    </View>
  );
};

export default edit;
