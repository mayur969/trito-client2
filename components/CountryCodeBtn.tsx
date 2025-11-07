import CountryCode from "@/services/CountryCode";
import useAuthStore from "@/store/authStore";
import Ionicons from "@expo/vector-icons/Ionicons";;
import { useEffect, useState } from "react";
import {
  Modal,
  TouchableWithoutFeedback,
  View,
  FlatList,
  TouchableOpacity,
  Image,
  Text,
  TextInput,
  ListRenderItemInfo,
} from "react-native";

type MappedData = {
  code: string;
  name: string;
  callingCodes: string;
  flag: string;
};

export const CountryCodeBtn = () => {
  const [data, setData] = useState<MappedData[] | null>([]);
  const [filteredData, setFilteredData] = useState<MappedData[] | null>([]);
  const [selectedCode, setSelectedCode] = useState<MappedData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const setCountryCode = useAuthStore((state) => state.setCountryCode);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      const result = await CountryCode();
      if (result instanceof Error) {
        setError(result.message);
      } else {
        setData(result);
        setFilteredData(result);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (data && data.length > 0) {
      const defaultData = data.filter((a) => a.code === "US");
      if (defaultData.length > 0) {
        setSelectedCode(defaultData[0]);
        setCountryCode(`${defaultData[0].callingCodes}`);
      }
    }
  }, [data]);

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text) {
      const filtered = data?.filter(
        item =>
          item.name.toLowerCase().includes(text.toLowerCase()) ||
          item.callingCodes.includes(text)
      );
      setFilteredData(filtered || []);
    } else {
      setFilteredData(data);
    }
  };

  const contryCodeModal = () => {
    const renderItem = ({ item }: ListRenderItemInfo<MappedData>) => {
      return (
        <TouchableOpacity
          className=" flex-1 p-4 flex-row items-center border-b border-gray-100"
          onPress={() => {
            setSelectedCode(item);
            setModalVisible(false);
            setCountryCode(`${item.callingCodes}`);
          }}
        >
          <Image 
            source={{ uri: item.flag }} 
            className="h-8 w-8 mr-4" 
            resizeMode="contain" 
          />
          <View className="flex-1">
            <Text className="text-base font-medium">{item.name}</Text>
          </View>
          <Text className="text-base text-gray-600">{item.callingCodes}</Text>
        </TouchableOpacity>
      );
    };

    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 bg-black/50">
          <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
            <View className="absolute inset-0 h-1/5" />
          </TouchableWithoutFeedback>
          
          <View className="mt-auto bg-white rounded-t-3xl">
            <View className="p-4 border-b border-gray-200 flex-row justify-between items-center">
              <Text className="text-xl font-semibold">Select Country</Text>
              <TouchableOpacity 
                onPress={() => setModalVisible(false)}
                className="p-2 -mr-2"
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <View className="p-4">
              <View className="bg-gray-100 rounded-lg flex-row items-center px-4 py-2">
                <Ionicons name="search" size={20} color="#666" />
                <TextInput
                  className="flex-1 ml-2 text-base"
                  placeholder="Search country or code"
                  value={searchQuery}
                  onChangeText={handleSearch}
                />
              </View>
            </View>

            <FlatList
              data={filteredData}
              renderItem={renderItem}
              keyExtractor={(item) => item.code}
              showsVerticalScrollIndicator={false}
              className="px-4"
              style={{ maxHeight: '60%' }}
            />
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View className="flex flex-row">
      <TouchableOpacity
        className="flex flex-row items-center px-3 gap-2"
        onPress={() => setModalVisible(true)}
      >
        <Image
          source={{ uri: selectedCode?.flag }}
          resizeMode="contain"
          className="w-6 h-6"
        />
        <Text className="text-base">{selectedCode?.callingCodes}</Text>
        <Ionicons name="chevron-down-outline" size={16} color="#666"/>
      </TouchableOpacity>
      {contryCodeModal()}
    </View>
  );
};
