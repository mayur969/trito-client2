import { View, Text, TouchableOpacity, Linking, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useMemo, useCallback } from "react";

type AccountStatusParams = {
  type?: "suspended" | "banned";
  suspensionStartDate?: string; // ISO date string when suspension started
};

const APPEAL_WAIT_DAYS = 30; // Appeal can be done after 30 days

export default function AccountSuspended() {
  const params = useLocalSearchParams<AccountStatusParams>();
  const accountType = params.type || "suspended"; // Default to suspended
  const isBanned = accountType === "banned";

  // Calculate appeal information from suspension start date
  const appealInfo = useMemo(() => {
    if (isBanned) return null;

    if (!params.suspensionStartDate) {
      // If no start date provided, show generic message
      return {
        daysRemaining: null,
        canAppeal: false,
        appealDate: null,
        suspensionStartDate: null,
      };
    }

    const suspensionStartDate = new Date(params.suspensionStartDate);
    const now = new Date();

    // Calculate appeal date (30 days after suspension start)
    const appealDate = new Date(suspensionStartDate);
    appealDate.setDate(appealDate.getDate() + APPEAL_WAIT_DAYS);

    // Calculate days remaining until appeal
    const diffTime = appealDate.getTime() - now.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const canAppeal = daysRemaining <= 0;

    return {
      daysRemaining: Math.max(0, daysRemaining),
      canAppeal,
      appealDate,
      suspensionStartDate,
    };
  }, [params.suspensionStartDate, isBanned]);

  const formatDate = (date: Date | null) => {
    if (!date) return null;
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleAppealEmail = useCallback(() => {
    const email = "support@trito.app";
    const subject = "Appeal for Account Suspension";
    const body = `Dear Support Team,

I am writing to appeal my account suspension.

Suspension Start Date: ${
      appealInfo?.suspensionStartDate
        ? formatDate(appealInfo.suspensionStartDate)
        : "N/A"
    }

Please provide details about your appeal here...

Thank you.`;

    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    Linking.openURL(mailtoUrl).catch((err) => {
      console.error("Failed to open email client:", err);
      // Fallback: copy email to clipboard or show error
    });
  }, [appealInfo]);

  return (
    // <SafeAreaView className="flex-1 bg-feather-beige">
      <ScrollView
        className="flex-1 bg-feather-beige"
        contentContainerClassName="items-center px-6 pb-6"
        showsVerticalScrollIndicator={true}
      >
        {/* Icon Container */}
        <View className="mb-8">
          <View
            className={`${
              isBanned ? "bg-red-100" : "bg-amber-100"
            } p-6 rounded-full mb-4`}
          >
            <Ionicons
              name={isBanned ? "ban" : "time-outline"}
              size={52}
              color={isBanned ? "#DC2626" : "#F59E0B"}
            />
          </View>
        </View>

        {/* Content Card */}
        <View className="bg-white rounded-3xl shadow-lg p-8 w-full max-w-sm">
          <Text className="text-3xl font-poppinsBold text-gray-900 mb-3 text-center">
            {isBanned ? "Account Banned" : "Account Suspended"}
          </Text>

          <View
            className={`h-1 w-16 ${
              isBanned ? "bg-red-600" : "bg-amber-500"
            } mx-auto mb-6 rounded-full`}
          />

          <Text className="text-gray-700 text-center text-base leading-6 mb-2 font-poppins">
            {isBanned
              ? "Your account has been permanently banned due to violation of our terms of service."
              : "Your account has been temporarily suspended."}
          </Text>

          {!isBanned && (
            <Text className="text-gray-600 text-center text-sm leading-6 mb-4 font-poppins">
              {appealInfo?.canAppeal
                ? "You can now appeal this suspension by emailing support@trito.app. Appeals can be submitted after 30 days from the suspension date."
                : appealInfo && appealInfo.daysRemaining !== null
                ? `You will be able to appeal this suspension in ${
                    appealInfo.daysRemaining
                  } day${
                    appealInfo.daysRemaining !== 1 ? "s" : ""
                  }. Appeals can be submitted via email to support@trito.app after 30 days from the suspension date.`
                : "Please contact our support team for assistance or more information. Appeals can be submitted via email to support@trito.app after 30 days from the suspension date."}
            </Text>
          )}

          {/* Appeal Information for Suspension */}
          {!isBanned && appealInfo && (
            <View
              className={`rounded-xl p-4 mb-6 border ${
                appealInfo.canAppeal
                  ? "bg-green-50 border-green-200"
                  : "bg-amber-50 border-amber-200"
              }`}
            >
              <View className="flex-row items-center justify-center mb-2">
                <Ionicons
                  name={
                    appealInfo.canAppeal
                      ? "checkmark-circle"
                      : "calendar-outline"
                  }
                  size={20}
                  color={appealInfo.canAppeal ? "#22c55e" : "#F59E0B"}
                />
                <Text
                  className={`${
                    appealInfo.canAppeal ? "text-green-700" : "text-amber-700"
                  } font-poppinsSemiBold ml-2 text-sm`}
                >
                  {appealInfo.canAppeal
                    ? "Appeal Available"
                    : "Appeal Countdown"}
                </Text>
              </View>
              {appealInfo.canAppeal ? (
                <View className="items-center">
                  <Text className="text-green-600 text-center text-xs font-poppins mb-1">
                    You can submit an appeal via email to request suspension
                    revocation.
                  </Text>
                  <Text className="text-green-600 text-center text-xs font-poppins mb-1">
                    Send your appeal to: support@trito.app
                  </Text>
                  {appealInfo.appealDate && (
                    <Text className="text-green-500 text-center text-xs font-poppins">
                      Appeal available since {formatDate(appealInfo.appealDate)}
                    </Text>
                  )}
                </View>
              ) : appealInfo.daysRemaining !== null ? (
                <View className="items-center">
                  <Text className="text-amber-700 text-center text-sm font-poppinsSemiBold mb-1">
                    {appealInfo.daysRemaining} day
                    {appealInfo.daysRemaining !== 1 ? "s" : ""} remaining
                  </Text>
                  {appealInfo.appealDate && (
                    <Text className="text-amber-600 text-center text-xs font-poppins">
                      Appeal available on {formatDate(appealInfo.appealDate)}
                    </Text>
                  )}
                  {appealInfo.suspensionStartDate && (
                    <Text className="text-amber-500 text-center text-xs font-poppins mt-1">
                      Suspended on {formatDate(appealInfo.suspensionStartDate)}
                    </Text>
                  )}
                </View>
              ) : (
                <Text className="text-amber-600 text-center text-xs font-poppins">
                  Appeal will be available 30 days after the suspension start
                  date. Send your appeal to support@trito.app.
                </Text>
              )}
            </View>
          )}

          {/* Support Info */}
          <View className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-100">
            <View className="flex-row items-center justify-center mb-2">
              <Ionicons name="mail-outline" size={20} color="#2563EB" />
              <Text className="text-blue-700 font-poppinsSemiBold ml-2 text-sm">
                Contact Support
              </Text>
            </View>
            <Text className="text-blue-600 text-center text-xs font-poppins">
              support@trito.app
            </Text>
          </View>

          {/* Appeal Button (only for suspended accounts that can appeal) */}
          {!isBanned && appealInfo?.canAppeal && (
            <TouchableOpacity
              onPress={handleAppealEmail}
              className="bg-green-500 py-4 px-8 rounded-xl shadow-md active:opacity-90 flex-row items-center justify-center mb-3"
            >
              <Ionicons name="mail-outline" size={20} color="#FFFFFF" />
              <Text className="text-white font-poppinsSemiBold text-base ml-2">
                Send Appeal via Email
              </Text>
            </TouchableOpacity>
          )}

          {/* Button */}
          <TouchableOpacity
            onPress={() => router.replace("/signIn")}
            className="bg-yellow-warm py-4 px-8 rounded-xl shadow-md active:opacity-90 flex-row items-center justify-center"
          >
            <Ionicons name="arrow-back-outline" size={20} color="#1F2937" />
            <Text className="text-gray-900 font-poppinsSemiBold text-base ml-2">
              Back to Login
            </Text>
          </TouchableOpacity>
        </View>

        {/* Additional Help Text */}
        <Text className="text-gray-500 text-xs text-center mt-6 px-4 font-poppins">
          {isBanned
            ? "If you believe this is an error, please contact our support team at support@trito.app immediately."
            : "If you have questions about your suspension or wish to appeal, please email support@trito.app."}
        </Text>
      </ScrollView>
    // </SafeAreaView>
  );
}
