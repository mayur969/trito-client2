import DateTimePickerComponent from "@/components/DateTimePicker";
import MapPopupModal from "@/components/modals/MapPopupModal";
import { apiEndpoints } from "@/constants/endPoints";
import { ApiError, handleApiError, patchApi } from "@/services/ApiService";
import useEventPostDetailsStore from "@/store/eventPostDetailsStore";
import { Location } from "@/types/global";
import { dateToString, timeTostring } from "@/utils/transform";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";

type FormData = {
  departureDate: Date;
  optOutDate: Date;
  eventPlan: string;
  meetingPoint: {
    address: string;
    latitude: number;
    longitude: number;
  };
  returnDate: Date;
  transportMode: string[];
};

const EventInfo = () => {
  const [meetingLocation, setMeetingLocation] = useState<{
    address?: string;
    latitude: number;
    longitude: number;
  }>({
    address: "",
    latitude: 0,
    longitude: 0,
  });
  const [isDestinationMapVisible, setDestinationMapVisible] = useState(false);
  const [isMeetingPointMapVisible, setMeetingPointMapVisible] = useState(false);
  const [dataHasEdited, setDataHasEdited] = useState(false);
  const [currentField, setCurrentField] = useState<
    "departureDate" | "optOutDate" | "returnDate" | null
  >(null);
  const [mode, setMode] = useState<"date" | "time">("date");
  const [input, setInput] = useState<string>("");
  const [showPicker, setShowPicker] = useState<boolean>(false);
  const [tempDate, setTempDate] = useState<Date>(new Date());

  const id = useEventPostDetailsStore((state) => state.id);
  const eventPlan = useEventPostDetailsStore(
    (state) => state.eventPostDetails.eventPlan
  );
  const meetingPoint = useEventPostDetailsStore(
    (state) => state.eventPostDetails.meetingPoint
  );
  const destination = useEventPostDetailsStore((state) => state.destination);
  const departureDate = useEventPostDetailsStore(
    (state) => state.departureDate
  );
  const transportMode = useEventPostDetailsStore(
    (state) => state.eventPostDetails.transportMode
  );
  const optOutDate = useEventPostDetailsStore((state) => state.optOutDate);
  const returnDate = useEventPostDetailsStore(
    (state) => state.eventPostDetails.returnDate
  );
  const isEditAllowed = useEventPostDetailsStore((state) => state.editAllowed);

  const {
    control,
    watch,
    formState: { errors },
    getValues,
    setValue,
    setError,
    clearErrors,
    reset,
  } = useForm<FormData>({
    defaultValues: {
      departureDate,
      optOutDate,
      returnDate,
      eventPlan,
      meetingPoint: {
        address: meetingLocation.address,
        latitude: meetingLocation.latitude,
        longitude: meetingLocation.longitude,
      },
      transportMode,
    },
  });

  const updatePostDetails = async () => {
    const formData = getValues();

    try {
      const url = apiEndpoints.eventPost.updateEventPostDetails.replace(
        ":postId",
        id
      );

      const data = {
        departureDate: formData.departureDate,
        optOutDate: formData.optOutDate,
        eventPostDetails: {
          returnDate: formData.returnDate,
          meetingPoint:
            formData.meetingPoint.latitude &&
            formData.meetingPoint.longitude &&
            formData.meetingPoint,
          transportMode: formData.transportMode,
          eventPlan: formData.eventPlan,
        },
      };

      const response = await patchApi(url, data);

      if (response.status === 200) {
        // Update local state after successful API call
        useEventPostDetailsStore.setState((state) => ({
          ...state,
          departureDate: formData.departureDate,
          optOutDate: formData.optOutDate,
          eventPostDetails: {
            ...state.eventPostDetails,
            returnDate: formData.returnDate,
            meetingPoint: formData.meetingPoint,
            transportMode: formData.transportMode,
            eventPlan: formData.eventPlan,
          },
        }));

        setDataHasEdited(false);
        reset();
      }
    } catch (error) {
      const errorMessage = handleApiError(error as ApiError);
      Alert.alert("Error", errorMessage);
    }
  };

  const setFormData = useCallback(() => {
    reset({
      departureDate,
      optOutDate,
      returnDate,
      eventPlan,
      meetingPoint: {
        address: meetingLocation.address,
        latitude: meetingLocation.latitude,
        longitude: meetingLocation.longitude,
      },
      transportMode,
    });
  }, [
    departureDate,
    optOutDate,
    returnDate,
    eventPlan,
    meetingLocation,
    transportMode,
  ]);

  useEffect(() => {
    setFormData();
  }, [meetingLocation]);

  useEffect(() => {
    if (meetingPoint || destination) {
      setMeetingLocation(meetingPoint || destination);
    }
  }, [meetingPoint, destination]);

  const openDateTimePicker = useCallback(
    (field: "departureDate" | "optOutDate" | "returnDate") => {
      if (!isEditAllowed || !dataHasEdited) return;
      setCurrentField(field);
      setMode("date");
      setShowPicker(true);
    },
    [isEditAllowed, dataHasEdited]
  );

  const watchDepartureDate = watch("departureDate");
  const watchOptOutDate = watch("optOutDate");

  const handleDateTimeChange = useCallback(
    (selectedDate: Date) => {
      if (!currentField || !isEditAllowed || !dataHasEdited) return;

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

        if (finalDate <= new Date()) {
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
          watchDepartureDate &&
          finalDate >= new Date(watchDepartureDate)
        ) {
          setError("optOutDate", {
            type: "manual",
            message: "Cancellation date must be before set out date",
          });
          hasError = true;
        }

        if (
          currentField === "returnDate" &&
          watchDepartureDate &&
          new Date(watchDepartureDate) >= finalDate
        ) {
          setError("returnDate", {
            type: "manual",
            message: "Return date must be after set out date",
          });
          hasError = true;
        }

        if (
          currentField === "departureDate" &&
          watchOptOutDate &&
          new Date(watchOptOutDate) >= finalDate
        ) {
          setError("departureDate", {
            type: "manual",
            message: "Departure date must be after cancellation date",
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
    [currentField, mode, tempDate, departureDate, isEditAllowed, dataHasEdited]
  );

  const handleLocationEdit = useCallback(
    (location: Location) => {
      if (isEditAllowed && dataHasEdited) {
        setMeetingLocation(location);
        setValue("meetingPoint", {
          address: location.address || "",
          latitude: location.latitude,
          longitude: location.longitude,
        });
      }
    },
    [isEditAllowed, dataHasEdited, setValue]
  );

  return (
    <ScrollView
      className="flex-1 bg-feather-beige"
      showsVerticalScrollIndicator={false}
    >
      <View className="p-6 pb-12">
        <View className="flex flex-col gap-4 pb-6">
          {/* Edit btn */}
          {isEditAllowed && (
            <View className="items-end mb-2">
              <TouchableOpacity
                onPress={
                  dataHasEdited
                    ? updatePostDetails
                    : () => setDataHasEdited(true)
                }
                className="bg-yellow-warm flex-row items-center rounded-full px-5 py-2.5"
              >
                <Feather
                  name={dataHasEdited ? "save" : "edit"}
                  size={18}
                  color="#FFFEFA"
                />
                <Text
                  className="font-poppinsSemiBold ml-2 text-feather-beige text-base capitalize"
                  style={{ includeFontPadding: false }}
                >
                  {dataHasEdited ? "save" : "edit"}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Departure Date */}
          <View className="flex flex-col gap-2">
            <Text className="font-poppins text-base text-gray-600 capitalize">
              Set Out Date
            </Text>
            <Controller
              control={control}
              name="departureDate"
              rules={{ required: "Set out date is required" }}
              render={({ field: { onChange, value } }) => (
                <TouchableOpacity
                  onPress={() => openDateTimePicker("departureDate")}
                  className="bg-white border border-gray-200 rounded-xl px-5 py-3 shadow-sm"
                  disabled={!isEditAllowed || !dataHasEdited}
                >
                  {value ? (
                    <View className="flex flex-row gap-3 items-center">
                      <Text className="text-base font-poppins text-gray-800">
                        {dateToString(new Date(value))}
                      </Text>
                      <Text className="text-base font-poppins text-gray-800">
                        {timeTostring(new Date(value))}
                      </Text>
                    </View>
                  ) : (
                    <Text className="text-base text-gray-400 font-poppins">
                      When does the plan begin?
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            />
            {errors.departureDate && (
              <Text className="text-red-500 text-sm font-poppins mt-1">
                {errors.departureDate.message}
              </Text>
            )}
          </View>

          {/* Opt-out Date */}
          <View className="flex flex-col gap-2">
            <Text className="font-poppins text-base text-gray-600 capitalize">
              Cancellation Deadline
            </Text>
            <Controller
              control={control}
              name="optOutDate"
              rules={{ required: "Set out date is required" }}
              render={({ field: { onChange, value } }) => (
                <TouchableOpacity
                  onPress={() => openDateTimePicker("optOutDate")}
                  className="bg-white border border-gray-200 rounded-xl px-5 py-3 shadow-sm "
                  disabled={!isEditAllowed && !dataHasEdited}
                >
                  {value ? (
                    <View className="flex flex-row gap-3 items-center">
                      <Text
                        className="text-base font-poppins text-gray-800"
                        style={{ includeFontPadding: false }}
                      >
                        {dateToString(new Date(value))}
                      </Text>
                      <Text className="text-base font-poppins text-gray-800">
                        {timeTostring(new Date(value))}
                      </Text>
                    </View>
                  ) : (
                    <Text className="text-base text-gray-400 font-poppins">
                      When does the plan begin?
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            />
            {errors.optOutDate && (
              <Text className="text-red-500 text-sm font-poppins mt-1">
                {errors.optOutDate.message}
              </Text>
            )}
          </View>

          {/* Destination point */}
          <View className="flex flex-col gap-2">
            <Text className="font-poppins text-base text-gray-600 capitalize">
              Destination point
            </Text>
            <View className="bg-white border border-gray-200 rounded-xl px-5 py-2 shadow-sm flex-row justify-between items-center">
              <Text className="font-poppins text-gray-800 text-base flex-1 pr-4 ">
                {destination?.address
                  ? destination.address
                  : `${destination.latitude.toFixed(
                      3
                    )}, ${destination.longitude.toFixed(3)}`}
              </Text>
              <TouchableOpacity
                className={`p-2 rounded-full bg-yellow-warm`}
                onPress={() => setDestinationMapVisible(true)}
              >
                <Ionicons name="location" size={26} color="white" />
              </TouchableOpacity>

              <MapPopupModal
                visible={isDestinationMapVisible}
                onClose={() => setDestinationMapVisible(false)}
                coordinates={{
                  latitude: destination.latitude,
                  longitude: destination.longitude,
                }}
              />
            </View>
          </View>

          {/* Event Plan */}
          <View className="flex flex-col gap-2">
            <Text className="font-poppins text-base text-gray-600 capitalize">
              Event Plan
            </Text>
            <Controller
              control={control}
              name="eventPlan"
              render={({ field: { onChange, value } }) => (
                <View className="bg-white border border-gray-200 rounded-xl px-4 shadow-sm overflow-visible">
                  {isEditAllowed && dataHasEdited ? (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      numberOfLines={3}
                      multiline
                      className="flex-1 bg-transparent text-gray-800 text-base font-poppins"
                      style={{ includeFontPadding: false }}
                      placeholder="Enter event plan details..."
                      placeholderTextColor="#9CA3AF"
                    />
                  ) : value?.trim() ? (
                    <Text className="font-poppins px-2 py-3 text-gray-800">
                      {value}
                    </Text>
                  ) : (
                    <Text
                      className="font-poppins px-2 py-3 text-gray-400"
                      style={{ includeFontPadding: false }}
                    >
                      No plan is drafted yet...
                    </Text>
                  )}
                </View>
              )}
            />
          </View>

          {/* Meeting Point */}
          <View className="flex flex-col gap-2">
            <Text className="font-poppins text-base text-gray-600 capitalize">
              Meeting Point
            </Text>
            <View className="bg-white border border-gray-200 rounded-xl px-5 py-2 shadow-sm">
              <View className="flex-row justify-between items-center">
                <Text
                  className="font-poppins text-gray-800 text-base flex-1 pr-4"
                  style={{ includeFontPadding: false }}
                >
                  {meetingLocation?.address
                    ? meetingLocation.address
                    : `${meetingLocation.latitude.toFixed(
                        3
                      )}, ${meetingLocation.longitude.toFixed(3)}`}
                </Text>
                {isEditAllowed && dataHasEdited ? (
                  <TouchableOpacity
                    className="p-2 rounded-full bg-yellow-warm"
                    onPress={() => setMeetingPointMapVisible(true)}
                  >
                    <Feather name="edit" size={20} color="white" />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    className="p-2 rounded-full bg-yellow-warm"
                    onPress={() => setMeetingPointMapVisible(true)}
                  >
                    <Ionicons name="location" size={26} color="white" />
                  </TouchableOpacity>
                )}
              </View>
            </View>
            <MapPopupModal
              visible={isMeetingPointMapVisible}
              onClose={() => setMeetingPointMapVisible(false)}
              editable={isEditAllowed && dataHasEdited}
              coordinates={{
                latitude: meetingLocation.latitude,
                longitude: meetingLocation.longitude,
              }}
              onPress={handleLocationEdit}
            />
          </View>

          {/* Return Date */}
          <View className="flex flex-col gap-2">
            <Text className="font-poppins text-base text-gray-600 capitalize">
              Return Date
            </Text>
            <Controller
              control={control}
              name="returnDate"
              rules={{ required: "Set out date is required" }}
              render={({ field: { onChange, value } }) => (
                <TouchableOpacity
                  onPress={() => openDateTimePicker("returnDate")}
                  className="bg-white border border-gray-200 rounded-xl px-5 py-3 shadow-sm"
                  disabled={!isEditAllowed || !dataHasEdited}
                >
                  {value ? (
                    <View className="flex flex-row gap-3 items-center">
                      <Text className="text-base font-poppins text-gray-800">
                        {dateToString(new Date(value))}
                      </Text>
                      <Text className="text-gray-600">
                        {timeTostring(new Date(value))}
                      </Text>
                    </View>
                  ) : (
                    <Text className="text-base text-gray-400 font-poppins">
                      Date of return is yet to be added
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            />
            {errors.returnDate && (
              <Text className="text-red-500 text-sm font-poppins mt-1">
                {errors.returnDate.message}
              </Text>
            )}
          </View>

          {/* transport Mode */}
          <View className="flex flex-col gap-2">
            <Text className="font-poppins text-base text-gray-600 capitalize">
              Transport Mode
            </Text>
            <Controller
              control={control}
              name="transportMode"
              render={({ field: { value, onChange } }) => {
                const removeTag = (tagToRemove: string) => {
                  onChange(value.filter((tag: string) => tag !== tagToRemove));
                };

                const addTag = () => {
                  const trimmed = input.trim();
                  if (trimmed && !value.includes(trimmed)) {
                    onChange([...value, trimmed]);
                  }
                  setInput("");
                };

                return (
                  <View
                    className={`bg-white px-3 py-2 border border-gray-200 rounded-xl shadow-sm ${
                      !isEditAllowed || !dataHasEdited ? "bg-gray-500" : ""
                    }`}
                  >
                    <View className="flex-row flex-wrap gap-2">
                      {value.map((tag) => (
                        <View
                          key={tag}
                          className="flex-row items-center bg-yellow-warm px-5 py-3 rounded-full"
                        >
                          <Text
                            className="font-poppinsSemiBold tracking-wider text-black"
                            style={{ includeFontPadding: false }}
                          >
                            {tag}
                          </Text>
                          {isEditAllowed && dataHasEdited && (
                            <TouchableOpacity onPress={() => removeTag(tag)}>
                              <Ionicons name="close" size={20} color="black" />
                            </TouchableOpacity>
                          )}
                        </View>
                      ))}
                      {isEditAllowed && dataHasEdited ? (
                        <TextInput
                          className="font-poppins"
                          style={{ includeFontPadding: false }}
                          placeholder="Add mode of transport"
                          value={input}
                          onChangeText={setInput}
                          onSubmitEditing={addTag}
                          returnKeyType="done"
                        />
                      ) : value.length === 0 ? (
                        <Text className="font-poppins text-gray-400 px-3 py-2">
                          No travel option set
                        </Text>
                      ) : null}
                    </View>
                  </View>
                );
              }}
            />
          </View>
        </View>
      </View>

      <DateTimePickerComponent
        show={showPicker}
        mode={mode}
        display="spinner"
        onDateChange={(date) => {
          handleDateTimeChange(date);
        }}
      />
    </ScrollView>
  );
};

export default EventInfo;
