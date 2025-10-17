import { FunctionComponent, ReactNode } from 'react'
import { TouchableOpacity, Text, View } from 'react-native'

type CustomBtnProps = {
    title: string,
    style?: string,
    textStyle?: string,
    onPress: ()=> void,
    disabled?: boolean,
    icon?: ReactNode
}

const CustomBtn: FunctionComponent<CustomBtnProps>  = ({title, style, textStyle, onPress, disabled, icon})=> {
  return (
    <TouchableOpacity 
      className={`items-center p-4 rounded-full ${style} ${disabled ? 'opacity-50' : ''}`} 
      onPress={onPress}
      disabled={disabled}
    >
      <View className="flex-row items-center justify-center">
        {icon}
        <Text className={`text-xl ${textStyle}`}>
          {title}
        </Text>
      </View>
    </TouchableOpacity>
  )
}

export default CustomBtn