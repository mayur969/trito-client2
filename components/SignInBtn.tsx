import { TouchableOpacity, View, Text, Image, ImageSourcePropType } from "react-native";

type SignInBtnProps = {
    name: string,
    icon: ImageSourcePropType,
    onClick: (name: string) => void;
}

const SignInBtn = ({ name, icon, onClick }:SignInBtnProps) => {

  return (
    <TouchableOpacity onPress={() => onClick(name)} >
      <View className="signUp-btn">
        <Image
          source={icon}
          className="h-8 items-center"
          style={{ resizeMode: "contain" }}
        />
        <Text className="text-xl w-4/5 text-center">Continue with {name}</Text>
      </View>
    </TouchableOpacity>
  );
};

export default SignInBtn;