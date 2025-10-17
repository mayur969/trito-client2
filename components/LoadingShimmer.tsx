import React from "react";
import { View, Dimensions, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { Easing, useSharedValue, useAnimatedStyle, withRepeat, withTiming } from "react-native-reanimated";

const { width } = Dimensions.get("window");

type ShimmerColors = [string, string, ...string[]];

interface LoadingShimmerProps {
  style?: ViewStyle | ViewStyle[];
  borderRadius?: number;
  shimmerWidth?: number;
  shimmerColors?: ShimmerColors;
}

export const LoadingShimmer = ({
  style,
  borderRadius = 12,
  shimmerWidth = 120,
  shimmerColors = ["#ececec", "#f5f5f5", "#ececec"] as ShimmerColors,
}: LoadingShimmerProps) => {
  const translateX = useSharedValue(-shimmerWidth);

  React.useEffect(() => {
    translateX.value = withRepeat(
      withTiming(width, {
        duration: 1200,
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View
      className="flex-1 bg-gray-200 overflow-hidden"
      style={[{ borderRadius }, style]}
    >
      <Animated.View style={[{ position: "absolute", inset: 0 }, animatedStyle]}>
        <LinearGradient
          colors={shimmerColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ width: shimmerWidth, height: "100%" }}
          className="h-full"
        />
      </Animated.View>
    </View>
  );
};

export default LoadingShimmer; 