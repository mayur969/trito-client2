import CustomBtn from "@/components/CustomBtn";
import DateTimePickerComponent from "@/components/DateTimePicker";
import { apiEndpoints } from "@/constants/endPoints";
import {
  ApiError,
  postApi,
  handleApiError,
  getApi,
} from "@/services/ApiService";
import useAuthStore from "@/store/authStore";
import { dateToString } from "@/utils/transform";
import { RegisterFormValidations } from "@/utils/validations";
import Ionicons from "@expo/vector-icons/Ionicons";
import { CommonActions } from "@react-navigation/native";
import { useNavigation } from "expo-router";
import { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";

const SignUp = () => {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    dob: "",
    email: "",
    password: "",
    gender: "",
  });
  const [errors, setErrors] = useState({
    name: "",
    username: "",
    dob: "",
    email: "",
    password: "",
    gender: "",
  });
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);
  const [show, setShow] = useState<boolean>(false);
  const [focusedInput, setFocusedInput] = useState<string>("");
  const [userNameCheck, setUserNameCheck] = useState<
    "ideal" | "checking" | "available" | "notAvailable"
  >("ideal");
  const signUpInput = useAuthStore((state) => state.signUpInput);
  const signUpMethod = useAuthStore((state) => state.signUpMethod);
  const countryCode = useAuthStore((state) => state.countryCode);
  const setIsLoggedIn = useAuthStore((state) => state.setIsLoggedIn);
  const setUserInfo = useAuthStore((state) => state.setUserInfo);
  const navigation = useNavigation();
  const [apiError, setApiError] = useState<string>("");

  const handleChange = (name: string, value: string | Date) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleDateChange = (newDate: Date) => {
    setShow(false);
    handleChange("dob", newDate);
  };

  const checkUsername = async () => {
    setFocusedInput("");
    setUserNameCheck("checking");
    try {
      const url = apiEndpoints.auth.checkUsername;
      const res = await getApi(url, null, { username: formData.username });

      if (res.status === 200) {
        if (res.data.available) {
          // set flag username checked
          setUserNameCheck("available");
        } else {
          setErrors((prev) => ({
            ...prev,
            username: "Username not available!",
          }));
          setUserNameCheck("notAvailable");
        }
      }
    } catch (error) {
      const errorMessage = handleApiError(error as ApiError);
      setApiError(errorMessage);
    }
  };

  const handleSubmit = async () => {
    setApiError(""); // Clear any previous API errors

    let formValidate = RegisterFormValidations(formData);
    if (!formValidate.isValid) {
      setErrors(formValidate.newErrors);
      return;
    }

    const data: {
      name: string;
      username: string;
      dob: Date;
      password?: string;
      email?: string;
      phone?: string;
      signUpMethod: string;
    } = {
      ...formData,
      signUpMethod,
      dob: new Date(formData.dob),
      email: formData.email || signUpInput.email,
    };
    if (signUpMethod === "phone" && signUpInput.phone) {
      data.phone = `${countryCode}${signUpInput.phone}`;
    }

    try {
      const response = await postApi(apiEndpoints.auth.register, data);

      if (response.status === 200) {
        setIsLoggedIn(true);
        setUserInfo(response.data);

        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: "(tabs)" }],
          })
        );
      }
    } catch (error) {
      const errorMessage = handleApiError(error as ApiError);
      setApiError(errorMessage);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
    >
      <ScrollView className="flex-1">
        <View className="px-6 py-8">
          {/* Header */}
          <Text className="text-2xl font-semibold mb-8">
            Complete Your Profile
          </Text>

          {/* Form Fields */}
          <View className="gap-4">
            {/* Full Name */}
            <View className="gap-2">
              <Text className="text-base font-medium">Full name</Text>
              <TextInput
                placeholder="Enter your legal name"
                value={formData.name}
                onChangeText={(value) => {
                  handleChange("name", value);
                  setErrors((prev) => ({
                    ...prev,
                    name: "",
                  }));
                  setApiError("");
                }}
                onFocus={() => setFocusedInput("name")}
                onBlur={() => setFocusedInput("")}
                className={`bg-gray-50 border ${
                  focusedInput === "name" ? "border-black" : "border-gray-200"
                } rounded-xl px-4 py-3 text-base`}
              />
              {errors.name && (
                <Text className="text-red-500 text-sm">{errors.name}</Text>
              )}
              <Text className="text-sm text-gray-500">
                Please enter your name as it appears on your government ID
              </Text>
            </View>

            {/* Username */}
            <View className="gap-2">
              <Text className="text-base font-medium">Username</Text>
              <View>
                <TextInput
                  placeholder="Create your username"
                  value={formData.username}
                  onChangeText={(value) => {
                    handleChange("username", value);
                    setErrors((prev) => ({
                      ...prev,
                      username: "",
                    }));
                    setUserNameCheck("ideal");
                    setApiError("");
                  }}
                  onFocus={() => {
                    setFocusedInput("username");
                  }}
                  onBlur={checkUsername}
                  className={`bg-gray-50 border ${
                    errors.username
                      ? "border-red-500"
                      : focusedInput === "username"
                      ? "border-black"
                      : "border-gray-200"
                  } rounded-xl px-4 py-3 text-base`}
                  autoCapitalize="none"
                />
                {userNameCheck === "checking" && (
                  <ActivityIndicator
                    size="small"
                    color="#666"
                    className="absolute right-4 top-[14px]"
                  />
                )}
                {userNameCheck === "available" && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color="green"
                    className="absolute right-4 top-[14px]"
                  />
                )}
                {userNameCheck === "notAvailable" && (
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color="red"
                    className="absolute right-4 top-[14px]"
                  />
                )}
              </View>
              {errors.username && (
                <Text className="text-red-500 text-sm">{errors.username}</Text>
              )}
            </View>

            {/* Date of Birth */}
            <View>
              <View className="gap-2">
                <Text className="text-base font-medium">Date of birth</Text>
                <TouchableOpacity
                  onPress={() => {
                    setFocusedInput("");
                    setShow(true);
                    setErrors((prev) => ({
                      ...prev,
                      dob: "",
                    }));
                    setApiError("");
                  }}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3"
                >
                  <Text
                    className={`text-base ${
                      formData.dob ? "text-black" : "text-gray-500"
                    }`}
                  >
                    {formData.dob
                      ? dateToString(new Date(formData.dob))
                      : "Enter your birthdate"}
                  </Text>
                </TouchableOpacity>
                <DateTimePickerComponent
                  show={show}
                  mode="date"
                  display="spinner"
                  onDateChange={handleDateChange}
                  initialDate={
                    new Date(
                      new Date().setFullYear(new Date().getFullYear() - 18)
                    )
                  }
                />
                {errors.dob && (
                  <Text className="text-red-500 text-sm">{errors.dob}</Text>
                )}
              </View>
              <Text className="text-sm text-gray-500">
                You must be at least 18 years old to sign up
              </Text>
            </View>

            {/* Gender Selection */}
            <View className="gap-2">
              <Text className="text-base font-medium">Gender</Text>
              <View className="flex-row gap-4">
                {["Male", "Female", "Other"].map((option) => (
                  <TouchableOpacity
                    key={option}
                    onPress={() => {
                      setFocusedInput("");
                      handleChange("gender", option.toLowerCase());
                      setErrors((prev) => ({
                        ...prev,
                        gender: "",
                      }));
                      setApiError("");
                    }}
                    className={`flex-1 flex-row items-center justify-center py-3 rounded-xl ${
                      formData.gender === option.toLowerCase()
                        ? "bg-yellow-warm border border-yellow-warm"
                        : "bg-gray-50 border border-gray-200"
                    }`}
                  >
                    <Text
                      className={`text-base ${
                        formData.gender === option.toLowerCase()
                          ? "font-medium text-black"
                          : "text-gray-500"
                      }`}
                    >
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              {errors.gender && (
                <Text className="text-red-500 text-sm">{errors.gender}</Text>
              )}
            </View>

            {/* Email (for phone sign up) */}
            {signUpMethod === "phone" && (
              <View className="gap-2">
                <Text className="text-base font-medium">Email address</Text>
                <TextInput
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChangeText={(value) => {
                    handleChange("email", value);
                    setErrors((prev) => ({
                      ...prev,
                      email: "",
                    }));
                    setApiError("");
                  }}
                  onFocus={() => setFocusedInput("email")}
                  onBlur={() => setFocusedInput("")}
                  className={`bg-gray-50 border ${
                    focusedInput === "email"
                      ? "border-black"
                      : "border-gray-200"
                  } rounded-xl px-4 py-3 text-base`}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                {errors.email && (
                  <Text className="text-red-500 text-sm">{errors.email}</Text>
                )}
              </View>
            )}

            {/* Password */}
            {(signUpMethod === "email" || signUpMethod === "phone") && (
              <View className="gap-2">
                <Text className="text-base font-medium">Password</Text>
                <View className="mb-4">
                  <View
                    className={`flex-row items-center bg-gray-50 border rounded-xl pr-3  shadow-sm ${
                      focusedInput === "password"
                        ? "border-black"
                        : "border-gray-200"
                    } `}
                  >
                    <TextInput
                      placeholder="Set your password"
                      secureTextEntry={!isPasswordVisible}
                      value={formData.password}
                      onChangeText={(value) => {
                        setErrors((prev) => ({
                          ...prev,
                          password: "",
                        }));
                        handleChange("password", value);
                        setApiError("");
                      }}
                      onFocus={() => setFocusedInput("password")}
                      onBlur={() => setFocusedInput("")}
                      className="flex-1 text-base px-4 py-4"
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
                {errors.password && (
                  <Text className="text-red-500 text-sm">
                    {errors.password}
                  </Text>
                )}
              </View>
            )}

            {/* Terms and Conditions */}
            <Text className="text-sm text-gray-600 leading-5">
              By selecting{" "}
              <Text className="font-medium">Agree and continue</Text>, I agree
              to Trito's <Text className="text-blue-600">Terms of Service</Text>
              , <Text className="text-blue-600">Nondiscrimination Policy</Text>{" "}
              and acknowledge the{" "}
              <Text className="text-blue-600">Privacy Policy</Text>.
            </Text>

            {/* Submit Button */}
            <CustomBtn
              title="Agree and continue"
              style="bg-yellow-warm py-4 rounded-xl"
              textStyle="font-poppinsSemiBold text-base text-feather-beige"
              onPress={handleSubmit}
            />
            {/* API Error Message */}
            {apiError && (
              <Text className="text-red-500 text-sm text-center mb-4">
                {apiError}
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SignUp;
