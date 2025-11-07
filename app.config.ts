import 'dotenv/config';
import { ExpoConfig, ConfigContext } from '@expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "trito",
  slug: "trito-prod",
  newArchEnabled: true,
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/app-icon.png",
  scheme: "trito",
  userInterfaceStyle: "automatic",
  splash: {
    image: "./assets/images/splash-icon.png",
    resizeMode: "contain",
    backgroundColor: "#FFDA3D",
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: "app.trito.social",
    config: {
      googleMapsApiKey: process.env.GOOGLE_MAPS_IOS_API_KEY,
    },
    infoPlist: {
      CFBundleURLTypes: {
        CFBundleURLSchemes: [
          "com.googleusercontent.apps.514844732969-896iit8h4m0gph478ls2427vve1nlj2o"
        ],
      },
      NSLocationWhenInUseUsageDescription:
        "This app uses your location to show relevant content.",
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/images/adaptive-icon.png",
      backgroundColor: "#FFDA3D",
    },
    config: {
      googleMaps: {
        apiKey: process.env.GOOGLE_MAPS_ANDROID_API_KEY,
      },
    },
    softwareKeyboardLayoutMode: "pan",
    package: "app.trito.social",
    permissions: ["ACCESS_FINE_LOCATION"],
  },
  web: {
    bundler: "metro",
    output: "static",
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    [
      "expo-build-properties",
      {
        android: {
          compileSdkVersion: 35,
          targetSdkVersion: 35,
          manifestApplication: {
            supportsScreens: {
              smallScreens: true,
              normalScreens: true,
              largeScreens: false,
              xlargeScreens: false,
              anyDensity: true
            }
          }
        },
      },
    ],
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
  ],

  experiments: {
    typedRoutes: true,
  },
  extra: {
    eas: {
      projectId: "a25c254e-8682-4240-b755-21199d6003e1",
    },
    BACKEND_HOST_URL: process.env.BACKEND_HOST_URL,
    SOCKET_HOST_URL: process.env.SOCKET_HOST_URL,
    GOOGLE_ANDROID_CLIENT_ID: process.env.GOOGLE_ANDROID_CLIENT_ID,
    GOOGLE_IOS_CLIENT_ID: process.env.GOOGLE_IOS_CLIENT_ID,
    GOOGLE_WEB_CLIENT_ID: process.env.GOOGLE_WEB_CLIENT_ID,
    GOOGLE_MAPS_ANDROID_API_KEY: process.env.GOOGLE_MAPS_ANDROID_API_KEY,
    GOOGLE_MAPS_IOS_API_KEY: process.env.GOOGLE_MAPS_IOS_API_KEY,
  },
  jsEngine: "hermes",
  updates: {
    url: "https://u.expo.dev/a25c254e-8682-4240-b755-21199d6003e1"
  },
  runtimeVersion: {
    policy: "appVersion"
  }
});
