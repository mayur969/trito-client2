import { Location } from "@/types/global";
import { useCallback, useRef, useState, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Modal,
  View,
  Text,
  Pressable,
  TouchableWithoutFeedback,
  TextInput,
  FlatList,
  Keyboard,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { v4 as uuidv4 } from "uuid";
import {
  fetchPlaceDetails,
  getPlaceSuggestions,
} from "@/lib/location/placeService";
import debounce from "lodash.debounce";
import useGlobalStore from "@/store/globalStore";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

type FormData = {
  search: string;
};

const MapPopupModal = ({
  visible,
  editable = false,
  onClose,
  coordinates: initialCoordinates,
  onPress,
}: {
  visible: boolean;
  onClose: () => void;
  editable?: boolean;
  coordinates: { latitude: number; longitude: number };
  onPress?: (value: Location) => void | undefined;
}) => {
  const userLocation = useGlobalStore((state) => state.location);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [sessionToken, setSessionToken] = useState(uuidv4());
  const [coordinates, setCoordinates] = useState(initialCoordinates);
  const mapRef = useRef<MapView | null>(null);
  const inputRef = useRef<TextInput>(null);
  const { control, setValue } = useForm<FormData>({
    defaultValues: {
      search: "",
    },
  });

  useEffect(() => {
    setCoordinates(initialCoordinates);
  }, [initialCoordinates]);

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
        setTimeout(() => {
          inputRef.current?.blur();
        }, 1000);
      }
    }, 400),
    [sessionToken]
  );

  const handlePlaceDetails = async (placeId: string) => {
    const result = await fetchPlaceDetails(placeId, sessionToken);

    if (result) {
      const { lat, lon, address, name } = result;

      const newCoordinates = {
        latitude: lat,
        longitude: lon,
      };
      setCoordinates(newCoordinates);

      if (onPress) {
        onPress({
          address: address,
          latitude: lat,
          longitude: lon,
        });
      }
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
  };

  const handleMapPress = (event: any) => {
    if (suggestions.length > 0) {
      return;
    }

    const { coordinate } = event.nativeEvent;
    setCoordinates(coordinate);
    if (onPress) {
      onPress({
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
      });
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/40 justify-center items-center">
        <TouchableWithoutFeedback onPress={onClose}>
          <View className="absolute top-0 bottom-0 left-0 right-0" />
        </TouchableWithoutFeedback>

        <View className="w-[95%] h-[80%] bg-feather-beige rounded-2xl overflow-hidden shadow-lg z-10">
          {editable && (
            <View className="flex-row bg-white px-3 items-center rounded-3xl absolute shadow-md top-4 left-4 right-4 z-10">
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
                      className="flex-1 text-lg"
                      value={value}
                      numberOfLines={1}
                      style={{ flex: 1 }}
                      onChangeText={(text) => {
                        onChange(text);
                        fetchSuggestions(text);
                      }}
                    />

                    {/* Suggestions List  */}
                    {suggestions.length > 0 && (
                      <View
                        pointerEvents="box-none"
                        className="absolute top-16 left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-20"
                      >
                        <TouchableWithoutFeedback>
                          <View
                            pointerEvents="auto"
                            className="bg-white border border-gray-200 rounded-lg shadow-lg"
                          >
                            <FlatList
                              className="w-full"
                              keyboardShouldPersistTaps="handled"
                              data={suggestions}
                              keyExtractor={(item) => item.place_id}
                              renderItem={({ item, index }) => (
                                <Pressable
                                  onPress={() =>
                                    handlePlaceDetails(item.place_id)
                                  }
                                  className="active:opacity-70"
                                >
                                  <View
                                    className={`px-4 py-3 w-full flex-row items-center border-b border-gray-200 rounded-b-md`}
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
                                        {item.structured_formatting
                                          ?.main_text || ""}
                                      </Text>
                                      <Text className="font-poppins text-gray-500 text-xs">
                                        {item.structured_formatting
                                          ?.secondary_text || ""}
                                      </Text>
                                    </View>
                                  </View>
                                </Pressable>
                              )}
                            />
                          </View>
                        </TouchableWithoutFeedback>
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
          )}
          <MapView
            ref={mapRef}
            style={{ flex: 1, overflow: "hidden" }}
            provider={PROVIDER_GOOGLE}
            region={{
              ...coordinates,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            }}
            onPress={handleMapPress}
          >
            <Marker coordinate={coordinates} />
          </MapView>
          <Pressable
            onPress={onClose}
            className="bg-gray-100 py-3 items-center"
          >
            <Text className="font-semibold text-gray-700">Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

export default MapPopupModal;
