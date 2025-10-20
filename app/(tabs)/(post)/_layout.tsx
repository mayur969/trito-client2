import { Stack } from "expo-router";

const TripPostLayout = () => {
  const headerOptions = {
    headerShadowVisible: false,
    headerStatusBarHeight: 0,
    headerShown: false
  };

  return (
    <>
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
    </>
  );
};

export default TripPostLayout;
