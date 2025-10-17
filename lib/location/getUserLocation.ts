import * as Location from "expo-location";
import { Alert } from "react-native";
import { openAppSettings } from "../settings/settingsAction";

export const getCurrentLocation = async () => {

    const currentLocation = await Location.getCurrentPositionAsync({});

    return {
        lat: currentLocation.coords.latitude,
        lon: currentLocation.coords.longitude,
    };
}

export const locationGrantAlert = () => {
    Alert.alert(
        "Location Access Needed",
        "To provide relevant content based on your area, we need access to your location. Please enable location permissions in your device settings.",
        [
            {
                text: "Cancel",
                style: "cancel",
            },
            { text: "Settings", style: "default", onPress: openAppSettings },
        ]
    );
}
