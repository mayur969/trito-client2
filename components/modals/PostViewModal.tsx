import {
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import SocialPostCard from "../socialPostComponents/SocialPostCard";
import { MaterialIcons } from "@expo/vector-icons";
import { ScrollView } from "react-native-gesture-handler";

interface IUser {
  username: string;
  name: string;
  profileImg?: string;
}
interface IFile {
  key: string;
  type: string;
  uri: string;
}
interface ISocialPost {
  _id: string;
  files: IFile[];
  caption: string;
  likes: number;
  disLikes: number;
  comments: number;
  userId: IUser;
  createdAt: string;
  isLiked: boolean;
  isDisliked: boolean;
}

const PostViewModal = ({
  socialPost,
  visible,
  onClose,
  onDelete,
  onEdit
}: {
  socialPost: ISocialPost;
  visible: boolean;
  onClose: () => void;
  onDelete?: () => void;
  onEdit?:()=> void;
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/40 justify-center items-center">
        <TouchableWithoutFeedback onPress={onClose}>
          <View className="absolute top-0 bottom-0 left-0 right-0 bg-black/40" />
        </TouchableWithoutFeedback>
        <ScrollView className="bg-feather-beige max-h-[75%] w-[95%] py-4 rounded-2xl">
          <SocialPostCard post={socialPost} isVisible={true} onDelete={onDelete} onEdit={onEdit} />
        </ScrollView>
      </View>
    </Modal>
  );
};

export default PostViewModal;
