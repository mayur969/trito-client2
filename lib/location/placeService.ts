import { apiEndpoints } from "@/constants/endPoints";
import { getApi } from "@/services/ApiService";
import Constants from "expo-constants";
import { Platform } from "react-native";

interface PlaceDetails {
  lat: number;
  lon: number;
  address: string;
  name: string
}

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

const apiKey =
    Platform.OS === "android"
      ? Constants.expoConfig?.extra?.GOOGLE_MAPS_ANDROID_API_KEY
      : Constants.expoConfig?.extra?.GOOGLE_MAPS_IOS_API_KEY;

export const fetchPlaceDetails = async (
  placeId: string,
  sessionToken: string,
  retries = 2
): Promise<PlaceDetails | null> => {
  try {
    const response = await getApi(
      apiEndpoints.googleapi.placesDetails,
      null,
      {
        place_id: placeId,
        key: apiKey,
        sessiontoken: sessionToken,
        fields: "name,geometry,formatted_address",
      }
    );

    if (response.status === 200) {
      const result = response.data.result;

      return {
        lat: result.geometry.location.lat,
        lon: result.geometry.location.lng,
        address: result.formatted_address,
        name: result.name
      };
    }

    return null;
  } catch (error) {
    if (retries > 0) {
        await delay(200);
        return fetchPlaceDetails(placeId, sessionToken, retries - 1 );
      }
  
      return null;
  }
};

export const getPlaceSuggestions  = async (
    searchText: string,
    location: { lat: number; lon: number },
    sessionToken: string,
  ): Promise<any[]> => {
    try {
      const response = await getApi(
        apiEndpoints.googleapi.placesAutocomplete,
        null,
        {
          input: searchText,
          location: `${location.lat},${location.lon}`,
          radius: 1000000,
          sessiontoken: sessionToken,
          key: apiKey,
        }
      );
  
      if (response.status === 200) {
        return response.data.predictions || [];
      }
  
      return [];
    } catch (error) {
      return [];
    }
  };
  