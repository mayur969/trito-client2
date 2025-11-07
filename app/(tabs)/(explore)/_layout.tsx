import "react-native-get-random-values";
import EventPostCard from "@/components/eventPostComponents/EventPostCard";
import { apiEndpoints } from "@/constants/endPoints";
import { getApi } from "@/services/ApiService";
import { isValidUrl } from "@/utils/validations";
import useGlobalStore from "@/store/globalStore";
import * as Location from "expo-location";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useCallback, useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
  Pressable,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import Slider from "@react-native-community/slider";
import { v4 as uuidv4 } from "uuid";
import debounce from "lodash.debounce";
import {
  getCurrentLocation,
  locationGrantAlert,
} from "@/lib/location/getUserLocation";
import {
  fetchPlaceDetails,
  getPlaceSuggestions,
} from "@/lib/location/placeService";
import { useFocusEffect } from "expo-router";

type FormData = {
  search: string;
};

interface User {
  name: string;
  username: string;
  profileImg?: string;
}

interface Destination {
  address: string;
  latitude: number;
  longitude: number;
}

interface HostUser {
  username: string;
  name: string;
  profileImg: string;
}

interface EventPostData {
  id: string;
  eventName: string;
  eventType: string;
  groupSize: number;
  groupComposition: string;
  destination: Destination;
  hostUser: HostUser;
  optOutDate: Date;
  departureDate: Date;
  members: number;
}

interface EventPost {
  id: string;
  event_name: string;
  event_type: string;
  group_size: number;
  group_composition: string;
  destination_address: string;
  latitude: number;
  longitude: number;
  host_name: string;
  host_username: string;
  host_profile_img: string;
  opt_out_date: string;
  departure_date: string;
  members_count: number;
  user_status: string;
}

const Explore = () => {
  const buttons = ["event", "people"];
  const [activatedBtn, setActivatedBtn] = useState(buttons[0]);
  const [showFilterOptions, setShowFilterOptions] = useState(false);
  const [profiles, setProfiles] = useState<User[]>([]);
  const [events, setEvents] = useState<EventPost[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedRadius, setSelectedRadius] = useState(10);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [sessionToken, setSessionToken] = useState(uuidv4());
  const userLocation = useGlobalStore((state) => state.location);
  const setLocation = useGlobalStore((state) => state.setGlobalState);
  const [searchLocation, setSearchLocation] = useState<{
    lat: number;
    lon: number;
  } | null>(null);

  const { control, handleSubmit, setValue, getValues } = useForm<FormData>({
    defaultValues: {
      search: "",
    },
  });

  useEffect(() => {
    (async () => {
      const { status } = await Location.getForegroundPermissionsAsync();

      if (status !== "granted") {
        locationGrantAlert();
        return;
      }
      const location = await getCurrentLocation();
      setLocation({
        location,
      });
    })();
  }, []);

  useEffect(() => {
    if (activatedBtn === "event" && userLocation && !isLoading) {
      fetchEvents(getValues("search"));
    }
  }, [activatedBtn, userLocation?.lat, userLocation?.lon, selectedRadius]);

  useFocusEffect(
    useCallback(() => {
      // On focus: do nothing
      return () => {
        // On blur (leaving page): clear all relevant states and input
        setProfiles([]);
        setEvents([]);
        setHasSearched(false);
        setSuggestions([]);
        setSearchLocation(null);
        setValue("search", "");
        setActivatedBtn(buttons[0]);
        setShowFilterOptions(false);
        setSelectedRadius(10);
        setSessionToken(uuidv4());
      };
    }, [])
  );

  const fetchEvents = async (searchText: string = "") => {
    if (isLoading) return;

    try {
      setIsLoading(true);
      setSuggestions([]);
      const url = apiEndpoints.eventPost.getPosts;
      const params: Record<string, string> = {
        searchRadius: selectedRadius.toString(),
      };

      if (searchText) {
        params.searchText = searchText;

        if (searchLocation?.lat && searchLocation?.lon) {
          params.lat = searchLocation.lat.toString();
          params.lon = searchLocation.lon.toString();
        }
      } else if (userLocation?.lat && userLocation?.lon) {
        params.lat = userLocation.lat.toString();
        params.lon = userLocation.lon.toString();
      }

      const response = await getApi(url, null, params);

      if (response.status === 200) {
        setEvents(response.data);
      } else {
        setEvents([]);
      }

      setHasSearched(true);
    } catch (err) {
      setEvents([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSuggestions = useCallback(
    debounce(async (searchText: string) => {
      if (!searchText && activatedBtn === "people") return;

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

  const handlePlaceDetails = async (placeId: string) => {
    const result = await fetchPlaceDetails(placeId, sessionToken);

    if (result) {
      setSearchLocation({ lat: result.lat, lon: result.lon });
      setValue("search", result.address);
      setSuggestions([]);
      setSessionToken(uuidv4());
    }
  };

  const onSubmit = async (data: FormData) => {
    if (activatedBtn === "event") {
      await fetchEvents(data.search);
    } else {
      try {
        setIsLoading(true);
        const url = apiEndpoints.user.searchProfiles.replace(
          "{search}",
          data.search
        );

        const response = await getApi(url);

        if (response.status === 200) {
          setProfiles(response.data.data);
        }
        setHasSearched(true);
      } catch (err) {
        setProfiles([]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const activeButton = useCallback(
    (btn: string) => {
      setActivatedBtn(btn);
      setProfiles([]);
      setEvents([]);
      setHasSearched(false);
      setValue("search", "");
    },
    [activatedBtn]
  );

  const renderContent = () => {
    if (isLoading) {
      return (
        <View className="flex-1 justify-center items-center py-10">
          <ActivityIndicator size="large" color="#FFDA6A" />
          <Text className="mt-4 text-gray-500 font-poppins">
            {activatedBtn === "event"
              ? "Searching events..."
              : "Searching profiles..."}
          </Text>
        </View>
      );
    }

    if (!hasSearched && activatedBtn === "people") {
      return (
        <View className="flex-1 justify-center items-center py-10">
          <MaterialCommunityIcons
            name="account-search"
            size={48}
            color="#888"
          />
          <Text className="mt-4 text-gray-500 font-poppins text-center px-6">
            Search for users by name or username
          </Text>
        </View>
      );
    }

    if (!hasSearched && activatedBtn === "event") {
      return (
        <View className="flex-1 justify-center items-center py-10">
          <MaterialCommunityIcons
            name="calendar-search"
            size={48}
            color="#888"
          />
          <Text className="mt-4 text-gray-500 font-poppins text-center px-6">
            Search for events by name, type, or destination
          </Text>
        </View>
      );
    }

    if (
      hasSearched &&
      activatedBtn === "people" &&
      (!profiles || profiles.length === 0)
    ) {
      return (
        <View className="flex-1 justify-center items-center py-10">
          <MaterialCommunityIcons
            name="account-search-outline"
            size={48}
            color="#888"
          />
          <Text className="mt-4 text-gray-500 font-poppins text-center px-6">
            No profiles found matching your search. Try different keywords.
          </Text>
        </View>
      );
    }

    if (
      hasSearched &&
      activatedBtn === "event" &&
      (!events || events.length === 0)
    ) {
      return (
        <View className="flex-1 justify-center items-center py-10">
          <MaterialCommunityIcons
            name="calendar-sync-outline"
            size={48}
            color="#888"
          />
          <Text className="mt-4 text-gray-500 font-poppins text-center px-6">
            No events found matching your search. Try different keywords or
            adjust the search radius.
          </Text>
        </View>
      );
    }

    if (activatedBtn === "event") {
      return events.map((event) => (
        <View key={event.id} className="px-4 pb-4">
          <EventPostCard
            postData={{
              eventPostData: {
                id: event.id,
                eventName: event.event_name,
                eventType: event.event_type,
                groupSize: event.group_size,
                groupComposition: event.group_composition,
                destination: {
                  address: event.destination_address || "",
                  latitude: event.latitude,
                  longitude: event.longitude,
                },
                hostUser: {
                  name: event.host_name,
                  username: event.host_username,
                  profileImg: event.host_profile_img || "",
                },
                optOutDate: new Date(event.opt_out_date),
                departureDate: new Date(event.departure_date),
                members: event.members_count,
              },
              status: event.user_status,
            }}
          />
        </View>
      ));
    }

    if (activatedBtn === "people") {
      return profiles.map((user: User) => (
        <View
          key={user.username}
          className="px-6 py-4 border-b border-gray-200"
        >
          <TouchableOpacity
            onPress={() => router.push(`/userProfile/${user.username}`)}
            className="flex-1 flex-row items-center"
          >
            <View className="h-20 w-20 bg-yellow-50 border-2 border-yellow-warm rounded-full overflow-hidden shadow-sm flex items-center justify-center">
              {user.profileImg && isValidUrl(user.profileImg) ? (
                <Image
                  source={{
                    uri: user.profileImg.toString(),
                  }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <MaterialCommunityIcons name="account" size={32} color="#888" />
              )}
            </View>
            <View className="ml-3 flex-1">
              <Text
                className="font-poppinsSemiBold text-base text-gray-800"
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {user.username}
              </Text>
              <Text className="font-poppins text-sm text-gray-500">
                {user.name}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      ));
    }
  };

  const renderFilterMenu = () => {
    if (!showFilterOptions) return null;

    return (
      <View className="absolute right-6 top-12 bg-white rounded-xl p-4 shadow-lg z-50 w-64">
        <Text className="text-lg font-poppinsSemiBold mb-2">Search Radius</Text>
        <View className="px-2">
          <Slider
            style={{ width: "100%", height: 40 }}
            minimumValue={10}
            maximumValue={50}
            step={10}
            value={selectedRadius}
            onValueChange={setSelectedRadius}
            minimumTrackTintColor="#FFDA6A"
            maximumTrackTintColor="#E5E5E5"
            thumbTintColor="#FFDA6A"
          />
          <View className="flex-row justify-between mt-1">
            <Text className="text-sm font-poppins text-gray-500">10km</Text>
            <Text className="text-sm font-poppins text-gray-500">50km</Text>
          </View>
          <Text className="text-center mt-2 font-poppinsSemiBold">
            {selectedRadius} km
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-feather-beige">
      <View className="flex flex-row p-6 gap-2">
        <View className="flex-1">
          <Controller
            control={control}
            name="search"
            // rules={{
            //   required: "Search field is required",
            //   minLength: {
            //     value: 2,
            //     message: "Search must be at least 2 characters",
            //   },
            // }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <>
                <TextInput
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    if (activatedBtn === "event") {
                      fetchSuggestions(text);
                    }
                  }}
                  placeholder={
                    activatedBtn === "event"
                      ? "destination, event name, event type, ... "
                      : "name, user name"
                  }
                  className="flex-1 px-4 py-2 bg-gray-100 rounded-full"
                />

                {/* Suggestions List */}
                {suggestions.length > 0 && (
                  <View className="absolute top-12 left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-60">
                    <ScrollView className="max-h-60">
                      {suggestions.map((suggestion: any, index: number) => (
                        <Pressable
                          key={suggestion.place_id}
                          onPress={() =>
                            handlePlaceDetails(suggestion.place_id)
                          }
                          className={`px-4 py-3 flex-row items-center ${
                            index === suggestions.length - 1
                              ? "rounded-b-lg"
                              : "border-b border-gray-200 rounded-b-md"
                          }`}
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
                              {suggestion.structured_formatting?.main_text ||
                                ""}
                            </Text>
                            <Text className="font-poppins text-gray-500 text-xs">
                              {suggestion.structured_formatting
                                ?.secondary_text || ""}
                            </Text>
                          </View>
                        </Pressable>
                      ))}
                    </ScrollView>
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
        <View className="p-3 rounded-full bg-gray-100 border-gray-200">
          <TouchableOpacity
            onPress={() => {
              Keyboard.dismiss();
              handleSubmit(onSubmit)();
            }}
            className="justify-center"
          >
            <Ionicons name="search" size={20} color={"black"} />
          </TouchableOpacity>
        </View>
      </View>
      <View className="flex flex-row justify-between items-center px-6">
        <View className="flex-row gap-3">
          {buttons.map((button: string) => (
            <TouchableOpacity key={button} onPress={() => activeButton(button)}>
              <View
                className={`py-2 px-5 rounded-full ${
                  activatedBtn === button ? "bg-yellow-warm" : "bg-gray-100"
                }`}
              >
                <Text className="text-md font-poppinsSemiBold">{button}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {activatedBtn === "event" && (
          <>
            <TouchableOpacity
              onPress={() => setShowFilterOptions(!showFilterOptions)}
            >
              <View className="p-2 rounded-full bg-gray-100 border-gray-200">
                <MaterialCommunityIcons
                  name="filter"
                  size={22}
                  color={"black"}
                />
              </View>
            </TouchableOpacity>
            {renderFilterMenu()}
          </>
        )}
      </View>

      <ScrollView className="mt-8">{renderContent()}</ScrollView>
    </View>
  );
};

export default Explore;
