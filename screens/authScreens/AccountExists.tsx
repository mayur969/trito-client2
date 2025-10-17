import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { StackActions } from "@react-navigation/native";
import { useNavigation } from "expo-router";
import { FunctionComponent, useEffect, useState } from "react";
import { TouchableOpacity, View, Text, Image } from "react-native";
import icon from "../../constants/images";
import CustomBtn from "../../components/CustomBtn";
import { router } from "expo-router";

type AccountExistsProps = {
  method: string;
  name?: string;
  email?: string;
  phone?: string
};

const AccountExists: FunctionComponent<AccountExistsProps> = ({
  method,
  name,
  email,
  phone
}) => {
  const navigation = useNavigation();

  const redirect = () => {
    router.replace("/signIn");
  };

  useEffect(() => {
    navigation.setOptions({
      headerTitle: "",
      headerLeft: () => (
        <TouchableOpacity onPress={redirect} className="p-2">
          <Ionicons name="close" size={28} color="#333" />
        </TouchableOpacity>
      ),
    });

    const timer = setTimeout(() => {
      redirect();
    }, 10000);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View className="flex-1 px-6 py-8">
      <View className="items-center space-y-6">
        {/* Icon */}
        <View className="bg-yellow-50 rounded-full p-6 mb-4">
          <MaterialCommunityIcons name="account-circle-outline" size={32} color="black" />
        </View>

        {/* Title */}
        <Text className="text-2xl font-semibold text-center">
          Account Already Exists
        </Text>

        {/* Description */}
        <Text className="text-base text-gray-600 text-center px-4">
          Looks like you already have an account on Trito with {method} Sign In
        </Text>

        {/* User Info Card */}
        <View className="bg-gray-50 w-full rounded-xl p-4 space-y-2">
          <Text className="text-base font-medium">{name}</Text>
          <Text className="text-gray-600">{method === "phone" ? phone : email}</Text>
        </View>

        {/* Action Button */}
        <View className="w-full mt-6">
          <CustomBtn
            title="Continue to Sign In"
            style="bg-yellow-warm py-4 rounded-xl"
            textStyle="font-poppinsSemiBold text-base text-feather-beige"
            onPress={redirect}
          />
        </View>

        {/* Timer Text */}
        <Text className="text-sm text-gray-500 text-center mt-6">
          You will be automatically redirected to Sign In page in 5 seconds
        </Text>
      </View>
    </View>
  );
};

export default AccountExists;
