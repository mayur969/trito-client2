import "react-native-get-random-values";
import CustomBtn from "@/components/CustomBtn";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import {
  Text,
  TouchableOpacity,
  View,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  Pressable,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import useGlobalStore from "@/store/globalStore";
import useEventPostStore from "@/store/eventPostStore";
import { router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { useCallback, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import {
  fetchPlaceDetails,
  getPlaceSuggestions,
} from "@/lib/location/placeService";
import debounce from "lodash.debounce";
import { FlatList } from "react-native-gesture-handler";

type FormData = {
  search: string;
};

const Destination = () => {
  const userLocation = useGlobalStore((state) => state.location);
  const setEventPostData = useEventPostStore((state) => state.setEventPostData);
  const destination = useEventPostStore((state) => state.destination);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [sessionToken, setSessionToken] = useState(uuidv4());
  const [isSelectingSuggestion, setIsSelectingSuggestion] = useState(false);
  const mapRef = useRef<MapView | null>(null);
  const inputRef = useRef<TextInput>(null);

  const { control, setValue } = useForm<FormData>({
    defaultValues: {
      search: "",
    },
  });

  const fetchSuggestions = useCallback(
    debounce(async (searchText: string) => {
      if (!searchText) {
        setSuggestions([]);
        return;
      }

      if (userLocation) {
        const predictions = await getPlaceSuggestions(
          searchText,
          userLocation,
          sessionToken
        );
        setSuggestions(predictions);
      }
    }, 400),
    [sessionToken]
  );

  const handleMapPress = useCallback(
    (event: any) => {
      // Prevent map press when suggestions are visible or being selected
      if (suggestions.length > 0) {
        return;
      }

      const { coordinate } = event.nativeEvent;
      setEventPostData({
        destination: {
          latitude: coordinate.latitude,
          longitude: coordinate.longitude,
        },
      });
      setValue(
        "search",
        `${coordinate.latitude.toFixed(4)},${coordinate.longitude.toFixed(4)}`
      );

      mapRef.current?.animateToRegion(
        {
          latitude: coordinate.latitude,
          longitude: coordinate.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        500
      );
    },
    [suggestions, isSelectingSuggestion, setEventPostData, setValue]
  );

  const handlePlaceDetails = useCallback(
    async (placeId: string) => {
      setIsSelectingSuggestion(true);
      try {
        const result = await fetchPlaceDetails(placeId, sessionToken);

        if (result) {
          const { lat, lon, address, name } = result;
          const destinationData = {
            destination: {
              address: address,
              latitude: lat,
              longitude: lon,
            },
          };
          setEventPostData(destinationData);
          setValue("search", name);
          inputRef.current?.blur();
          setSuggestions([]);
          setSessionToken(uuidv4());

          mapRef.current?.animateToRegion(
            {
              latitude: lat,
              longitude: lon,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            },
            500
          );
        }
      } finally {
        setTimeout(() => {
          setIsSelectingSuggestion(false);
        }, 100);
      }
    },
    [sessionToken, setEventPostData, setValue, setSuggestions, setSessionToken]
  );

  const Continue = () => {
    if (destination.latitude === 0 && destination.longitude === 0) {
      Alert.alert(
        "Select destination",
        "Please select a destination on the map."
      );
      return;
    }
    router.push("/review");
  };

  const mapRegion = {
    latitude: userLocation?.lat || 0,
    longitude: userLocation?.lon || 0,
    latitudeDelta: 0.0522,
    longitudeDelta: 0.0421,
  };

  return (
    <KeyboardAvoidingView
      enabled
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View className="flex-1 bg-feather-beige">
        <View className="bg-gray-100 rounded-lg flex-1 relative">
          {/* Search Bar */}
          <View
            className="absolute top-4 left-4 right-4 z-10"
            // style={{ paddingHorizontal: 12, paddingVertical: 8 }}
          >
            <View className="flex-row items-center bg-white rounded-3xl shadow-md">
              <Controller
                control={control}
                name="search"
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <TextInput
                      ref={inputRef}
                      placeholder="Search destination of an event"
                      className="flex-1 text-lg p-4"
                      value={value}
                      onChangeText={(text) => {
                        onChange(text);
                        fetchSuggestions(text);
                      }}
                    />

                    {/* Suggestions List  */}
                    {suggestions.length > 0 && (
                      <View
                        pointerEvents="box-none"
                        className="absolute top-16 left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-30"
                      >
                        {/* Invisible backdrop to catch touches */}
                        <TouchableWithoutFeedback
                          onPress={() => {
                            setSuggestions([]);
                            Keyboard.dismiss();
                          }}
                        >
                          <View
                            className="absolute -top-20 -left-4 -right-4 -bottom-96 z-20"
                            pointerEvents="auto"
                          />
                        </TouchableWithoutFeedback>

                        {/* Suggestions container */}
                        <View
                          pointerEvents="auto"
                          className="bg-white border border-gray-200 rounded-lg shadow-lg z-30"
                          onStartShouldSetResponder={() => true}
                          onResponderGrant={() => {
                            setIsSelectingSuggestion(true);
                          }}
                          onResponderRelease={() => {
                            setTimeout(
                              () => setIsSelectingSuggestion(false),
                              100
                            );
                          }}
                        >
                          <FlatList
                            keyboardShouldPersistTaps="handled"
                            data={suggestions}
                            keyExtractor={(item) => item.place_id}
                            renderItem={({ item, index }) => (
                              <Pressable
                                onPress={(e) => {
                                  e.stopPropagation();
                                  e.preventDefault();
                                  Keyboard.dismiss();
                                  handlePlaceDetails(item.place_id);
                                }}
                                onPressIn={() => setIsSelectingSuggestion(true)}
                                className={`px-4 py-3 flex-row items-center border-b border-gray-200 rounded-b-md ${
                                  index === suggestions.length - 1
                                    ? "rounded-b-lg"
                                    : ""
                                }`}
                                android_ripple={{ color: "#f3f4f6" }}
                              >
                                <View className="mr-3">
                                  <MaterialIcons
                                    name="location-on"
                                    size={20}
                                    color="#666"
                                  />
                                </View>
                                <View className="flex-1">
                                  <Text className="font-poppinsSemiBold text-gray-800 text-sm">
                                    {item.structured_formatting?.main_text ||
                                      ""}
                                  </Text>
                                  <Text className="font-poppins text-gray-500 text-xs">
                                    {item.structured_formatting
                                      ?.secondary_text || ""}
                                  </Text>
                                </View>
                              </Pressable>
                            )}
                          />
                        </View>
                      </View>
                    )}

                    {error && (
                      <Text className="text-red-500 text-sm mt-1">
                        {error.message}
                      </Text>
                    )}
                  </>
                )}
              />
            </View>
          </View>

          <MapView
            ref={mapRef}
            style={{ flex: 1, borderRadius: 12, overflow: "hidden" }}
            initialRegion={mapRegion}
            provider={PROVIDER_GOOGLE}
            showsUserLocation={true}
            onPress={handleMapPress}
            scrollEnabled={!isSelectingSuggestion}
            zoomEnabled={!isSelectingSuggestion}
            rotateEnabled={!isSelectingSuggestion}
            pitchEnabled={!isSelectingSuggestion}
          >
            {destination &&
              destination.latitude !== 0 &&
              destination.longitude !== 0 && (
                <Marker
                  coordinate={{
                    latitude: destination.latitude,
                    longitude: destination.longitude,
                  }}
                />
              )}
          </MapView>

          {/* continue button */}
          <CustomBtn
            title="Continue"
            style="bg-yellow-warm absolute bottom-4 left-4 right-4 items-center"
            textStyle="font-poppinsSemiBold text-base text-feather-beige"
            onPress={Continue}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default Destination;
