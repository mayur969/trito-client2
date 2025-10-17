import CustomBtn from "@/components/CustomBtn";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Slider from "@react-native-community/slider";
import { dateToString, timeTostring } from "@/utils/transform";
import { useForm, Controller } from "react-hook-form";
import DateTimePickerComponent from "@/components/DateTimePicker";
import useEventPostStore from "@/store/eventPostStore";
import useAuthStore from "@/store/authStore";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

type FormData = {
  eventName: string;
  eventType: string;
  groupSize: number;
  groupComposition: "bros" | "gals" | "queers" | "crew";
  departureDate: Date;
  optOutDate: Date;
};

const tripConfig = () => {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<"date" | "time">("date");
  const [showPicker, setShowPicker] = useState<boolean>(false);
  const [currentField, setCurrentField] = useState<
    "departureDate" | "optOutDate" | null
  >(null);
  const [tempDate, setTempDate] = useState<Date>(new Date());
  const setEventPostData = useEventPostStore((state) => state.setEventPostData);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const eventPostData = useEventPostStore.getState();
  const gender = useAuthStore((state) => state.userInfo?.gender);

  const groupOptions =
    gender === "male"
      ? ["bros", "crew"]
      : gender === "female"
      ? ["gals", "crew"]
      : gender === "other"
      ? ["queers", "crew"]
      : ["crew"];

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
    setValue,
    setError,
    clearErrors,
    reset,
  } = useForm<FormData>({
    defaultValues: {
      eventName: "",
      groupSize: 2,
      eventType: "",
      groupComposition: "crew",
    },
  });

  // useEffect(() => {
  //   if (!isLoggedIn) {
  //     router.replace("/signIn");
  //   }
  // }, [isLoggedIn]);

  useEffect(() => {
    const isDifferentFromDefault =
      eventPostData.eventName !== "" ||
      eventPostData.eventType !== "" ||
      eventPostData.departureDate !== undefined ||
      eventPostData.optOutDate !== undefined;

    if (isDifferentFromDefault) {
      reset({
        eventName: eventPostData.eventName,
        eventType: eventPostData.eventType,
        groupSize: eventPostData.groupSize,
        groupComposition: eventPostData.groupComposition,
        departureDate: eventPostData.departureDate,
        optOutDate: eventPostData.optOutDate,
      });
    }
  }, [eventPostData, reset]);

  const departureDate = watch("departureDate");

  const openDateTimePicker = useCallback(
    (field: "departureDate" | "optOutDate") => {
      setCurrentField(field);
      setMode("date");
      setShowPicker(true);
    },
    []
  );

  const handleDateTimeChange = useCallback(
    (selectedDate: Date) => {
      if (!currentField) return;

      if (mode === "date") {
        const newDate = new Date(selectedDate);

        if (tempDate) {
          newDate.setHours(tempDate.getHours(), tempDate.getMinutes());
        }

        setTempDate(newDate);
        setMode("time");
        setShowPicker(true);
      } else {
        const finalDate = new Date(tempDate);
        finalDate.setHours(selectedDate.getHours(), selectedDate.getMinutes());
        let hasError = false;

        if (finalDate < new Date()) {
          setError(currentField, {
            type: "manual",
            message: `${
              currentField === "departureDate"
                ? "Set out"
                : currentField === "optOutDate"
                ? "Cancellation"
                : "Return"
            } date must be in the future`,
          });
          hasError = true;
        }

        if (
          currentField === "optOutDate" &&
          departureDate &&
          finalDate >= new Date(departureDate) &&
          finalDate < new Date()
        ) {
          setError("optOutDate", {
            type: "manual",
            message: "Cancellation date must be before set out date",
          });
          hasError = true;
        }

        if (!hasError) {
          setValue(currentField, finalDate);
          clearErrors(currentField);
        }

        setShowPicker(false);
        setMode("date");
        setCurrentField(null);
      }
    },
    [currentField, mode, tempDate, departureDate]
  );

  const onSubmit = (data: FormData) => {
    setEventPostData(data);
    reset();
    router.push("/destination");
  };

  return (
    <KeyboardAvoidingView
      enabled
      className="flex-1 bg-feather-beige"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        className="flex gap-2 p-6 relative"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 50 }}
      >
        {!isLoggedIn && (
          <View
            pointerEvents="auto"
            className="absolute top-0 left-0 right-0 bottom-0 z-50 bg-white/80 items-center justify-center"
          >
            <TouchableOpacity
              onPress={() => router.push("/signIn")}
              className="px-4 py-2 bg-yellow-warm rounded-full"
            >
              <Text className="font-poppinsSemiBold text-lg text-white">
                Sign In
              </Text>
            </TouchableOpacity>
            <Text className="font font-poppins text-black mt-4">
              Please sign in to create new event posts.
            </Text>
          </View>
        )}

        <View className="p-6 items-center">
          <Text className="font-poppins text-xl font-semibold text-gray-800">
            Create a new event post
          </Text>
        </View>
        {/* Event Name */}
        <Text className="font-poppins text-base text-gray-500 mb-2">
          Event name
        </Text>
        <Controller
          control={control}
          name="eventName"
          rules={{ required: "Event name is required" }}
          render={({ field: { onChange, value } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              className="flex-1 text-base text-gray-800 mr-2 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3"
              placeholder="Trail Adventure • Roadtrip Getaway..."
              numberOfLines={1}
            />
          )}
        />
        {errors.eventName && (
          <Text className="text-red-500 text-sm">
            {errors.eventName.message}
          </Text>
        )}

        {/* Event Type */}
        <Text className="font-poppins text-base text-gray-500 mb-2 mt-4">
          Event type
        </Text>
        <Controller
          control={control}
          name="eventType"
          rules={{ required: "Event type is required" }}
          render={({ field: { onChange, value } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              className="flex-1 text-base text-gray-800 mr-2 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3"
              placeholder="e.g., Hiking, Road Trip, Movie Night..."
              numberOfLines={1}
            />
          )}
        />
        {errors.eventType && (
          <Text className="text-red-500 text-sm">
            {errors.eventType.message}
          </Text>
        )}

        {/* Group Composition */}
        <Text className="font-poppins text-base text-gray-500 mb-2 mt-4">
          Group Composition
        </Text>
        <Controller
          control={control}
          name="groupComposition"
          render={({ field: { onChange, value } }) => (
            <View className="flex flex-row gap-4 mt-4">
              {groupOptions.map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => onChange(type)}
                  className={`flex-1 py-2 px-1 items-center font-poppins rounded-3xl border-1 ${
                    value === type
                      ? "bg-yellow-warm border-yellow-warm"
                      : "bg-gray-100 border-gray-200"
                  }`}
                >
                  <Text
                    className={`font-poppinsSemiBold text-base capitalize ${
                      value === type ? "text-feather-beige" : "text-gray-500"
                    }`}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        />

        {/* Group Size */}
        <Text className="font-poppins text-base text-gray-500 mb-2 mt-4">
          Group size
        </Text>
        <Controller
          control={control}
          name="groupSize"
          render={({ field: { onChange, value } }) => (
            <View className="px-4">
              <View style={{ height: 40, justifyContent: "center" }}>
                <Slider
                  minimumValue={2}
                  maximumValue={50}
                  step={1}
                  value={value}
                  onValueChange={onChange}
                  minimumTrackTintColor="#FFDA3D"
                  maximumTrackTintColor="#000000"
                  thumbTintColor="#FFDA3D"
                />
              </View>
              <Text className="text-center text-gray-600">{value} people</Text>
            </View>
          )}
        />

        {/* Departure Date */}
        <Text className="font-poppins text-base text-gray-500 mb-2 mt-4">
          Set out Date
        </Text>
        <Controller
          control={control}
          name="departureDate"
          rules={{ required: "Set out date is required" }}
          render={({ field: { onChange, value } }) => (
            <View>
              <TouchableOpacity
                onPress={() => openDateTimePicker("departureDate")}
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3"
              >
                {value ? (
                  <View className="flex flex-row gap-2">
                    <Text className="text-base">
                      {dateToString(new Date(value))}
                    </Text>
                    <Text>{timeTostring(new Date(value))}</Text>
                  </View>
                ) : (
                  <Text className="text-base text-gray-500">
                    When does the plan begin?
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        />
        {errors.departureDate && (
          <Text className="text-red-500 text-sm">
            {errors.departureDate.message}
          </Text>
        )}

        {/* Opt-out date */}
        <Text className="font-poppins text-base text-gray-500 mb-2 mt-4">
          Cancellation deadline
        </Text>
        <Controller
          control={control}
          name="optOutDate"
          rules={{
            required: "Cancellation date is required",
            validate: (value) => {
              if (!departureDate) return true;
              return (
                new Date(value) < new Date(departureDate) ||
                "Cancellation date must be before set out date"
              );
            },
          }}
          render={({ field: { value } }) => (
            <View>
              <TouchableOpacity
                onPress={() => openDateTimePicker("optOutDate")}
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3"
              >
                {value ? (
                  <View className="flex flex-row gap-2">
                    <Text className="text-base">
                      {dateToString(new Date(value))}
                    </Text>
                    <Text className="text-base">
                      {timeTostring(new Date(value))}
                    </Text>
                  </View>
                ) : (
                  <Text className="text-base text-gray-500">
                    Until when can users cancel?
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        />
        {errors.optOutDate && (
          <Text className="text-red-500 text-sm">
            {errors.optOutDate.message}
          </Text>
        )}

        <CustomBtn
          title="Continue"
          style="bg-yellow-warm mt-8 items-center mx-4"
          textStyle="font-poppinsSemiBold text-base text-feather-beige"
          onPress={handleSubmit(onSubmit)}
        />
      </ScrollView>

      <DateTimePickerComponent
        show={showPicker}
        mode={mode}
        display="spinner"
        onDateChange={(date) => {
          handleDateTimeChange(date);
        }}
      />
    </KeyboardAvoidingView>
  );
};

export default tripConfig;
