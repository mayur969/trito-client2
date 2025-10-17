import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import OtpVerify from "@/screens/authScreens/OtpVerify";
import PasswordVerify from "@/screens/authScreens/PasswordVerify";
import AccountExists from "@/screens/authScreens/AccountExists";
import useAuthStore from "@/store/authStore";
import { useLocalSearchParams } from "expo-router";

type AuthenticateParams = {
  authenticateState: "otpVerify" | "passwordVerify" | "accountExists";
  signedUpMethod?: string;
  name: string;
  email?: string;
  phone?: string;
};

const Authenticate = () => {
  const [authStep, setAuthStep] = useState<
    "otp" | "password" | "accountExists"
  >("otp");
  const params = useLocalSearchParams<AuthenticateParams>();
  const signUpMethod = useAuthStore((state) => state.signUpMethod);

  useEffect(() => {
    switch (params.authenticateState) {
      case "otpVerify":
        setAuthStep("otp");
        break;
      case "passwordVerify":
        setAuthStep("password");
        break;
      case "accountExists":
        setAuthStep("accountExists");
        break;
    }
  }, [params.authenticateState]);

  return (
    <View className="flex h-full px-6 bg-white">
      {authStep === "otp" && <OtpVerify method={signUpMethod} />}
      {authStep === "password" && <PasswordVerify method={signUpMethod} />}
      {authStep === "accountExists" && (
        <AccountExists
          method={params.signedUpMethod as string}
          {...(params.name ? { name: params.name } : {})}
          {...(params.email ? { email: params.email } : {})}
          {...(params.phone ? { phone: params.phone } : {})}

        />
      )}
    </View>
  );
};

export default Authenticate;
