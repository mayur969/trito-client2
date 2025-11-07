import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { View } from "react-native";

export const LoadingSpinner = ({ size = 24, color = "#FFDA6A" }) => {
    return (
      <View className="items-center justify-center">
        <MaterialCommunityIcons
          name="loading"
          size={size}
          color={color}
          className="animate-spin"
        />
      </View>
    );
  };