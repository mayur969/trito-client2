// based on account exists or not send to signup or password
//send data and method with it

import { FunctionComponent, useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { Link, router, useNavigation } from "expo-router";
import CustomBtn from "../../components/CustomBtn";
import useAuthStore from "@/store/authStore";
import { ApiError, handleApiError, postApi } from "@/services/ApiService";
import { apiEndpoints } from "@/constants/endPoints";

type OtpVerifyProps = {
  method: string;
};

const OtpVerify: FunctionComponent<OtpVerifyProps> = ({ method }) => {
  const navigation = useNavigation();
  const signUpMethod = useAuthStore((state) => state.signUpMethod);
  const signUpInput = useAuthStore((state) => state.signUpInput);
  const countryCode = useAuthStore((state) => state.countryCode);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    navigation.setOptions({
      headerTitle: `Verify your otp`,
      headerShadowVisible: true,
    });
  }, [navigation]);

  const handleChange = (value: string) => {
    setOtp(value);
  };

  const verifyOtp = async () => {
    const data: {
      email?: string;
      phone?: string;
      signUpMethod: string;
      otpCode: string;
    } = {
      signUpMethod,
      otpCode: otp,
    };

    if (signUpMethod === "email" && signUpInput.email) {
      data.email = signUpInput.email;
    } else if (signUpMethod === "phone" && signUpInput.phone) {
      data.phone = `${countryCode}${signUpInput.phone}`;
    } else {
      return;
    }

    try {
      const response = await postApi(apiEndpoints.auth.verifyOtp, data);

      if (response.data.passwordRequired) {
        router.push({
          pathname: "/authenticate",
          params: { authenticateState: "passwordVerify" },
        });
        return;
      } else if (!response.data.accountRegistered) {
        router.push("/signUp");
      } else if (response.data.accountRegistered) {
        router.push({
          pathname: "/authenticate",
          params: {
            authenticateState: "accountExists",
            signedUpMethod: response.data.signedUpMethod,
            name: response.data.userData.name,
            phone: response.data.userData?.phone,
            email: response.data.userData?.email,
          },
        });
      }
    } catch (error) {
      const errorMessage = handleApiError(error as ApiError);
      setError(errorMessage);
    }
  };

  return (
    <View className="flex-1 px-6 py-8">
      {/* Description */}
      <Text className="text-lg text-gray-600 mb-8">
        Enter the verification code we sent to{" "}
        <Text className="font-medium text-black">
          {signUpMethod === "email"
            ? signUpInput.email
            : `${countryCode}${signUpInput.phone}`}
        </Text>
      </Text>

      {/* OTP Input */}
      <View className="mb-6">
        <TextInput
          placeholder="Enter verification code"
          value={otp}
          onChangeText={(value) => {
            handleChange(value)
            setError("");
          }}
          keyboardType="number-pad"
          maxLength={6}
          className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-lg"
          autoFocus
        />
      </View>

      {/* Resend Code */}
      <TouchableOpacity className="mb-8">
        <Text className="text-center text-gray-600">
          Didn't receive the code?{" "}
          <Text className="text-blue-600 font-medium">Resend</Text>
        </Text>
      </TouchableOpacity>

      {/* Continue Button */}
      <CustomBtn
        title="Verify"
        style="bg-yellow-warm py-4 rounded-xl"
        textStyle="font-poppinsSemiBold text-base text-feather-beige"
        onPress={verifyOtp}
      />
      {error && (
        <Text className="text-red-500 text-sm mt-2 text-center">{error}</Text>
      )}
    </View>
  );
};

export default OtpVerify;
