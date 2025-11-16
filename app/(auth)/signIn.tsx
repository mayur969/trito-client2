import Ionicons from "@expo/vector-icons/Ionicons";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
// import * as AppleAuthentication from "expo-apple-authentication";
import { useEffect, useState, useCallback } from "react";
import {
  Text,
  TouchableOpacity,
  View,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import image from "@/constants/images";
import { router } from "expo-router";
import SignInBtn from "@/components/SignInBtn";
import CustomBtn from "@/components/CustomBtn";
import { CountryCodeBtn } from "@/components/CountryCodeBtn";
import { ApiError, handleApiError, postApi } from "@/services/ApiService";
import { apiEndpoints } from "@/constants/endPoints";
import useAuthStore from "@/store/authStore";
import Constants from "expo-constants";

WebBrowser.maybeCompleteAuthSession();

const SignIn = () => {
  const [errors, setErrors] = useState<{
    email?: string;
    phone?: string;
    api?: string;
  }>({});
  const countryCode = useAuthStore((state) => state.countryCode);
  const signUpInput = useAuthStore((state) => state.signUpInput);
  const signUpMethod = useAuthStore((state) => state.signUpMethod);
  const setSignUpInput = useAuthStore((state) => state.setSignUpInput);
  const setSignUpMethod = useAuthStore((state) => state.setSignUpMethod);
  const setIsLoggedIn = useAuthStore((state) => state.setIsLoggedIn);
  const setUserInfo = useAuthStore((state) => state.setUserInfo);

  const handleClick = (name: string) => {
    switch (name) {
      case "Google":
        handleGoogleSignIn();
        break;
      // case "Apple":
      //   handleAppleSignIn();
      //   break;
      case "Email":
        setSignUpMethod("email");
        setSignUpInput("phone", "");
        setErrors({});
        break;
      case "Phone":
        setSignUpMethod("phone");
        setSignUpInput("email", "");
        setErrors({});
        break;
    }
  };

  const getOtp = async () => {
    const data: {
      email?: string;
      phone?: string;
      signUpMethod: string;
    } = {
      signUpMethod,
    };

    if (signUpMethod === "email" && signUpInput.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(signUpInput.email)) {
        setErrors((prev) => ({ ...prev, email: "Invalid email format" }));
        return;
      }
      data.email = signUpInput.email;
    } else if (signUpMethod === "phone" && signUpInput.phone) {
      if (signUpInput.phone.length < 10) {
        setErrors((prev) => ({
          ...prev,
          phone: "Phone number must be 10 digits",
        }));
        return;
      }
      data.phone = `${countryCode}${signUpInput.phone}`;
    } else {
      setErrors((prev) => ({
        ...prev,
        api: "Please enter your email or phone number",
      }));
      return;
    }

    try {
      await postApi(apiEndpoints.auth.getOtp, data);

      router.push({
        pathname: "/authenticate",
        params: { authenticateState: "otpVerify" },
      });
    } catch (error) {
      const apiError = error as ApiError;
      if (apiError.errors && Array.isArray(apiError.errors)) {
        const fieldErrors = apiError.errors.reduce((acc, curr) => {
          return { ...acc, [curr.path]: curr.message };
        }, {} as Record<string, string>);

        setErrors((prev) => ({
          ...prev,
          ...fieldErrors,
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          api: handleApiError(apiError),
        }));
      }
    }
  };

  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: Constants.expoConfig?.extra?.GOOGLE_IOS_CLIENT_ID,
    androidClientId: Constants.expoConfig?.extra?.GOOGLE_ANDROID_CLIENT_ID,
    webClientId: Constants.expoConfig?.extra?.GOOGLE_WEB_CLIENT_ID,
    scopes: ["profile", "email"],
  });

  const sendTokenToBackend = useCallback(async (token: string) => {
    try {
      const response = await postApi(apiEndpoints.auth.oAuth, {
        token,
        platform: Platform.OS,
        signUpMethod,
      });

      if (!response.data.accountRegistered) {
        router.replace("/signUp");
      } else {
        console.log(response)
        router.replace({
          pathname: "/authenticate",
          params: {
            authenticateState: "accountExists",
            signedUpMethod: response.data.signedUpMethod,
            name: response.data.userData.name,
            email: response.data.userData.email,
            phone: response.data.userData.phone
          },
        });
      }
    } catch (error) {
      const apiError = error as ApiError;
      setErrors((prev) => ({
        ...prev,
        api: handleApiError(apiError) || "Failed to authenticate with Google. Please try again.",
      }));
    }
  }, []);

  useEffect(() => {
    if (!response) {
      return;
    }

    if (response.type === "success") {
      const { authentication } = response;

      if (authentication?.accessToken) {
        sendTokenToBackend(authentication.accessToken);
      } else {
        setErrors((prev) => ({
          ...prev,
          api: "Failed to get authentication token. Please try again.",
        }));
      }
    } else if (response.type === "error") {
      setErrors((prev) => ({
        ...prev,
        api: "Google sign-in failed. Please try again.",
      }));
    } else if (response.type === "cancel" || response.type === "dismiss") {
      console.log("User cancelled Google sign-in");
    } else {
      console.log("Unknown response type:", response.type);
    }
  }, [response, sendTokenToBackend]);

  const handleGoogleSignIn = async () => {
    setSignUpMethod("google");
    try {
      await promptAsync();
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        api: "Failed to initiate Google sign-in. Please try again.",
      }));
    }
  };

  // const handleAppleSignIn = async () => {
  //   setsignUpMethod("apple");
  //   console.log("Apple sign in");

  //   try {
  //     const credential = await AppleAuthentication.signInAsync({
  //       requestedScopes: [
  //         AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
  //         AppleAuthentication.AppleAuthenticationScope.EMAIL,
  //       ],
  //     });

  //     const response = await axios.post("YOUR_BACKEND_URL/auth/apple", {
  //       token: credential,
  //     });

  //     console.log(response);
  //   } catch (error) {
  //     if (error.code === "ERR_CANCELED") {
  //       // Handle user cancelling the sign-in flow
  //       console.log("User Cancelled sign in");
  //     } else {
  //       // Handle other errors
  //       console.log(error);
  //     }
  //   }
  // };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView className="flex-1">
          <View className="flex-1 px-6 py-4">
            <View className="flex-row justify-between items-center mb-8">
              <TouchableOpacity
                className="p-4 flex-row items-center"
                onPress={() => router.back()}
              >
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
              <Text className="text-2xl font-semibold text-center flex-1 -ml-8">
                Welcome
              </Text>
            </View>

            {/* Main Content */}
            <View className="mb-8">
              <Text className="text-lg text-center text-gray-600 mb-8">
                Log in or create an account to continue
              </Text>

              {/* Social Sign In Buttons */}
              <View className="space-y-4 mb-8">
                <SignInBtn
                  name="Google"
                  icon={image.googleIcon}
                  onClick={handleClick}
                />
                {/* <SignInBtn name="Apple" icon={image.appleIcon} onClick={handleClick} /> */}
              </View>

              {/* Divider */}
              <View className="flex-row items-center mb-8">
                <View className="flex-1 h-[1px] bg-gray-200" />
                <Text className="mx-4 text-gray-500">or continue with</Text>
                <View className="flex-1 h-[1px] bg-gray-200" />
              </View>

              {/* Email/Phone Toggle */}
              <View className="flex-row justify-center space-x-4 mb-6">
                <TouchableOpacity
                  onPress={() => {
                    setSignUpMethod("email");
                    setSignUpInput("phone", "");
                    setErrors({});
                  }}
                  className={`px-4 py-2 rounded-full ${
                    signUpMethod === "email" ? "bg-gray-100" : ""
                  }`}
                >
                  <Text
                    className={`${
                      signUpMethod === "email" ? "text-black" : "text-gray-500"
                    }`}
                  >
                    Email
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setSignUpMethod("phone");
                    setSignUpInput("email", "");
                    setErrors({});
                  }}
                  className={`px-4 py-2 rounded-full ${
                    signUpMethod === "phone" ? "bg-gray-100" : ""
                  }`}
                >
                  <Text
                    className={`${
                      signUpMethod === "phone" ? "text-black" : "text-gray-500"
                    }`}
                  >
                    Phone
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Input Field */}
              {signUpMethod === "email" ? (
                <View className="mb-6">
                  <View className="border border-gray-200 px-4 py-3 rounded-xl bg-gray-50">
                    <TextInput
                      placeholder="Enter your email"
                      value={signUpInput.email ?? ""}
                      onChangeText={(value) => {
                        setSignUpInput("email", value);
                        setErrors({});
                      }}
                      className="text-base"
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                  {errors.email && (
                    <Text className="text-red-500 mt-1">{errors.email}</Text>
                  )}
                </View>
              ) : (
                <View className="mb-6">
                  <View className="flex-row border border-gray-200 px-2 py-3 rounded-xl bg-gray-50">
                    <CountryCodeBtn />
                    <TextInput
                      placeholder="Enter your phone number"
                      keyboardType="numeric"
                      value={signUpInput.phone ?? ""}
                      onChangeText={(value) => {
                        setSignUpInput("phone", value.slice(0, 10));
                        setErrors({});
                      }}
                      maxLength={10}
                      className="text-base flex-1"
                    />
                  </View>
                  {errors.phone && (
                    <Text className="text-red-500 mt-1">{errors.phone}</Text>
                  )}
                </View>
              )}

              {/* Continue Button */}
              <CustomBtn
                title="Continue"
                style="bg-yellow-warm py-4 rounded-xl shadow-sm"
                textStyle="font-poppinsSemiBold text-base text-feather-beige"
                onPress={() => getOtp()}
              />
              {errors.api && (
                <Text className="text-red-500 text-sm mt-2 text-center">
                  {errors.api}
                </Text>
              )}
              {/* Terms and Privacy */}
              <View className="flex-row flex-wrap justify-center mt-6 px-4">
                <Text className="text-gray-500 text-sm">
                  By continuing, you agree to our{" "}
                </Text>

                <TouchableOpacity onPress={() => router.push("/serviceTerms")}>
                  <Text
                    className="text-blue-500 text-sm font-poppins"
                    style={{ includeFontPadding: false }}
                  >
                    Terms of Service
                  </Text>
                </TouchableOpacity>

                <Text className="text-gray-500 text-sm"> and </Text>

                <TouchableOpacity onPress={() => router.push("/privacyPolicy")}>
                  <Text
                    className="text-blue-500 text-sm font-poppins"
                    style={{ includeFontPadding: false }}
                  >
                    Privacy Policy
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SignIn;
