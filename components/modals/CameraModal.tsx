import Fontisto from "@expo/vector-icons/Fontisto";
import Ionicons  from "@expo/vector-icons/Ionicons";
import { Modal, Text, TouchableOpacity, View } from "react-native";
import { useImagePicker } from "@/hooks/useImagePicker";
import { useEffect } from "react";
import { AspectRatio, MediaTypes } from "@/types/global";

interface CameraModalProps {
  visible: boolean;
  onClose: () => void;
  onMediaSelected?: (assets: any) => void;
  mediaTypes?: MediaTypes;
  allowsMultiple?: boolean;
  aspectRatio?: AspectRatio
}

const CameraModal = ({
  visible,
  onClose,
  onMediaSelected,
  mediaTypes = "images",
  allowsMultiple = false,
  aspectRatio
}: CameraModalProps) => {
  const { assets, pick, clearAssets } = useImagePicker();

  useEffect(() => {
    if (assets.length > 0 && onMediaSelected) {
      onMediaSelected(assets);
      clearAssets();
      onClose();
    }
  }, [assets, onMediaSelected]);

  const handleCameraPress = async () => {
    try {
      await pick({
        from: "camera",
        mediaTypes,
        allowsMultiple,
        aspectRatio
      });
    } catch (error) {
      onClose();
    }
  };

  const handleGalleryPress = async () => {
    try {
      await pick({
        from: "gallery",
        mediaTypes,
        allowsMultiple,
        aspectRatio
      });
    } catch (error) {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        className="flex-1 justify-end bg-black/50"
      >
        <View className="bg-feather-beige rounded-t-3xl p-6">
          <View className="items-center mb-6">
            <View className="w-12 h-1 bg-gray-300 rounded-full mb-4" />
            <Text className="font-poppins text-xl font-semibold text-gray-800">
              Choose Media
            </Text>
          </View>

          <View className="flex-row justify-center gap-16 mb-8">
            <TouchableOpacity
              onPress={handleCameraPress}
              className="items-center py-6"
            >
              <View className="bg-feather-beige rounded-full mb-2">
                <Fontisto name="camera" size={32} color="#333" />
              </View>
              <Text className="font-poppins text-gray-700">Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleGalleryPress}
              className="items-center py-6"
            >
              <View className="bg-feather-beige rounded-full mb-2">
                <Ionicons name="images" size={32} color="#333" />
              </View>
              <Text className="font-poppins text-gray-700">Gallery</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={onClose}
            className="bg-yellow-warm py-4 rounded-2xl"
          >
            <Text className="text-center font-poppins text-gray-700">
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

export default CameraModal;
