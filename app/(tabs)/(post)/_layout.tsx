import { NavigationContainer } from "@react-navigation/native";
import { Stack } from "expo-router";

const TripPostLayout = () => {
  const headerOptions = {
    headerShadowVisible: false,
    headerStatusBarHeight: 0,
    headerShown: false
  };

  return (
    <NavigationContainer>
      <Stack initialRouteName="tripConfig" screenOptions={headerOptions}>
        <Stack.Screen
          name="tripConfig"
        />
        <Stack.Screen
          name="destination"
        />
        <Stack.Screen
          name="review"
        />
      </Stack>
    // </NavigationContainer>
  );
};

export default TripPostLayout;
