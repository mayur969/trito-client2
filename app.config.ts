import 'dotenv/config';
import { ExpoConfig, ConfigContext } from '@expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "trito",
  slug: "trito-social",
  newArchEnabled: true,
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "trito",
  userInterfaceStyle: "automatic",
  splash: {
    image: "./assets/images/splash.png",
    resizeMode: "contain",
    backgroundColor: "#FDB833",
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: "app.tritosocial.trito",
    config: {
      googleMapsApiKey: process.env.GOOGLE_MAPS_IOS_API_KEY,
    },
    infoPlist: {
      CFBundleURLTypes: {
        CFBundleURLSchemes: [
          "com.googleusercontent.apps.456175079765-cr6kdh4g9ecmjujfvs6m8rcr4d0e928f",
        ],
      },
      NSLocationWhenInUseUsageDescription:
        "This app uses your location to show relevant content.",
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/images/adaptive-icon.png",
      backgroundColor: "#ffffff",
    },
    config: {
      googleMaps: {
        apiKey: process.env.GOOGLE_MAPS_ANDROID_API_KEY,
      },
    },
    softwareKeyboardLayoutMode: "pan",
    package: "app.tritosocial.trito",
    permissions: ["ACCESS_FINE_LOCATION"],
  },
  web: {
    bundler: "metro",
    output: "static",
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    [
      "expo-image-picker",
      {
        photosPermission:
          "This app needs access to your photos so you can share them with friends.",
        cameraPermission:
          "This app needs access to your camera to take photos and record videos.",
        microphonePermission:
          "This app needs access to your microphone to record audio in videos.",
      },
    ],
    [
      "expo-location",
      {
        locationAlwaysAndWhenInUsePermission:
          "Allow trito to use your location.",
      },
    ],
    [
      "expo-video",
      {
        supportsBackgroundPlayback: true,
        supportsPictureInPicture: true,
      },
    ],
    [
      "react-native-google-mobile-ads",
      {
        "androidAppId": "ca-app-pub-4906365611060875~6731411333",
        "iosAppId": "ca-app-pub-4906365611060875~9563238596"
      }
    ],
    
  ],

  experiments: {
    typedRoutes: true,
  },
  extra: {
    eas: {
      projectId: "f8764c0a-f693-4164-8fbb-688fb0cbed01",
    },
    BACKEND_HOST_URL: process.env.BACKEND_HOST_URL,
    SOCKETIO_HOST_URL: process.env.SOCKETIO_HOST_URL,
    GOOGLE_ANDROID_CLIENT_ID: process.env.GOOGLE_ANDROID_CLIENT_ID,
    GOOGLE_IOS_CLIENT_ID: process.env.GOOGLE_IOS_CLIENT_ID,
    GOOGLE_WEB_CLIENT_ID: process.env.GOOGLE_WEB_CLIENT_ID,
    GOOGLE_MAPS_ANDROID_API_KEY: process.env.GOOGLE_MAPS_ANDROID_API_KEY,
    GOOGLE_MAPS_IOS_API_KEY: process.env.GOOGLE_MAPS_IOS_API_KEY,
  },
  jsEngine: "hermes",
});
