import React from "react";
import { View, Text, TouchableOpacity, Animated } from "react-native";

interface EnhancedTabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
  style?: any;
}

const EnhancedTabBar: React.FC<EnhancedTabBarProps> = ({
  state,
  descriptors,
  navigation,
  style,
}) => {
  return (
    <View
      className="flex-row bg-[#FFFEFA] px-5 py-2 shadow-md"
      // style={[{
      //   shadowColor: '#000',
      //   shadowOffset: {
      //     width: 0,
      //     height: 2,
      //   },
      //   shadowOpacity: 0.1,
      //   shadowRadius: 3,
      //   elevation: 3,
      // }, style]}
    >
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            style={{
              flex: 1,
              alignItems: "center",
              paddingVertical: 12,
              paddingHorizontal: 16,
              marginHorizontal: 4,
              borderRadius: 20,
              backgroundColor: isFocused ? "#FFE94E" : "transparent",
              borderWidth: isFocused ? 0 : 1,
              borderColor: "#E5E5E5",
              shadowColor: isFocused ? "#FFE94E" : "transparent",
              shadowOffset: {
                width: 0,
                height: 2,
              },
              shadowOpacity: isFocused ? 0.3 : 0,
              shadowRadius: 4,
              elevation: isFocused ? 3 : 0,
            }}
            onPress={onPress}
            activeOpacity={0.7}
          >
            <Text className={`text-[14px] capitalize tracking-[0.5px] ${isFocused ? "text-[#1F2937] font-bold" : "text-[#6B7280] font-medium"}`}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default EnhancedTabBar;
