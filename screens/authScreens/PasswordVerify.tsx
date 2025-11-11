import { FunctionComponent, useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { router, useNavigation } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";;
import CustomBtn from "../../components/CustomBtn";
import useAuthStore from "@/store/authStore";
import axios from "axios";
import { ApiError, handleApiError, postApi } from "@/services/ApiService";
import { apiEndpoints } from "@/constants/endPoints";
import { CommonActions } from "@react-navigation/native";

type PasswordVerifyProps = {
  method: string;
};

const PasswordVerify: FunctionComponent<PasswordVerifyProps> = ({ method }) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const signUpMethod = useAuthStore((state) => state.signUpMethod);
  const signUpInput = useAuthStore((state) => state.signUpInput);
  const countryCode = useAuthStore((state) => state.countryCode);
  const setIsLoggedIn = useAuthStore((state) => state.setIsLoggedIn);
  const setUserInfo = useAuthStore((state) => state.setUserInfo);
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({
      headerTitle: `Enter your password`,
      headerShadowVisible: true,
    });
  }, [navigation]);

  const login = async () => {
    const data: {
      email?: string;
      phone?: string;
      signUpMethod: string;
      password?: string;
    } = {
      signUpMethod,
      password,
    };

    if (signUpMethod === "email") {
      data.email = signUpInput.email;
    } else if (signUpMethod === "phone") {
      data.phone = `${countryCode}${signUpInput.phone}`;
    }

    try {
      const response = await postApi(apiEndpoints.auth.login, data);
      
      if (response.status === 200) {
        setIsLoggedIn(true);
        setUserInfo(response.data);
        router.replace("/(tabs)");
      }
    } catch (error) {
      const apiError = error as ApiError;
      const errorCode = apiError.code || apiError.data?.errorCode;
      const status = apiError.status;

      console.log(apiError);
      console.log(errorCode);
      console.log(status)

      // Redirect to account suspended/banned screen based on error details
      const isSuspended =
        errorCode === "ACCOUNT_SUSPENDED" ||
        status === 423 ||
        (apiError.message || "").toLowerCase().includes("suspend");

      const isBanned =
        errorCode === "ACCOUNT_BANNED" ||
        status === 403 ||
        (apiError.message || "").toLowerCase().includes("ban");

      if (isSuspended || isBanned) {
        const suspensionStartDate =
          apiError.data?.suspensionStartDate || apiError.data?.suspendedAt || undefined;

        router.replace({
          pathname: "/(auth)/accountSuspended",
          params: {
            type: isBanned ? "banned" : "suspended",
            ...(suspensionStartDate ? { suspensionStartDate } : {}),
          },
        });
        return;
      }

      const errorMessage = handleApiError(apiError);
      setError(errorMessage);
    }
  };

  return (
    <View className="flex-1 px-6 py-8">
      {/* Header */}
      <Text className="text-2xl font-semibold mb-6">Welcome back!</Text>

      <Text className="text-base text-gray-600 mb-8">
        Please enter your password for{" "}
        <Text className="font-medium text-black">
          {signUpMethod === "email"
            ? signUpInput.email
            : `${countryCode}${signUpInput.phone}`}
        </Text>
      </Text>

      {/* Password Input */}
      <View className="mb-6">
        <View
          className={`flex-row items-center bg-gray-50 border ${
            isFocused ? "border-black" : "border-gray-200"
          } rounded-xl px-4 py-3`}
        >
          <TextInput
            placeholder="Enter your password"
            secureTextEntry={!isPasswordVisible}
            value={password}
            onChangeText={setPassword}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="flex-1 text-base"
          />
          <TouchableOpacity
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            className="pl-3"
          >
            <Ionicons
              name={isPasswordVisible ? "eye-off" : "eye"}
              size={20}
              color="#666"
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Continue Button */}
      <CustomBtn
        title="Sign In"
        style="bg-yellow-warm py-4 rounded-xl mb-6"
        textStyle="font-poppinsSemiBold text-base text-feather-beige"
        onPress={login}
      />
      {error && (
        <Text className="text-red-500 text-sm mt-2 text-center">{error}</Text>
      )}

      {/* Forgot Password */}
      <TouchableOpacity>
        <Text className="text-center text-blue-600 font-medium">
          Forgot password?
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default PasswordVerify;
