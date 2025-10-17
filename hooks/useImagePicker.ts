import { openAppSettings } from '@/lib/settings/settingsAction';
import { AspectRatio } from '@/types/global';
import * as ImagePicker from 'expo-image-picker';
import { useState, useCallback } from 'react';
import { Alert } from 'react-native';

export type PickedAsset = {
    uri: string;
    type: string;
    name: string;
    size?: number;
    height?: number;
    width?: number;
    duration?: number | undefined;
};

type PickerOptions = {
    from: 'camera' | 'gallery';
    mediaTypes?: 'images' | 'videos' | ['images', 'videos'];
    allowsMultiple?: boolean;
    aspectRatio?: AspectRatio;
};

type PermissionType = 'camera' | 'gallery';

const mapAssetToPickedAsset = (asset: ImagePicker.ImagePickerAsset): PickedAsset => {
    const filename = asset.uri.split('/').pop() || 'untitled';
    const extMatch = /\.(\w+)$/.exec(filename);
    const ext = extMatch?.[1];
    const mediaType: 'image' | 'video' = asset.type?.startsWith('video') ? 'video' : 'image';

    return {
        uri: asset.uri,
        type: asset.mimeType || `${mediaType}/${ext}`,
        name: filename,
        size: asset.fileSize,
        height: asset.height,
        width: asset.width,
        duration: mediaType === "video" ? asset.duration || undefined : undefined
    };
};

const checkPermission = async (type: PermissionType): Promise<boolean> => {

    const requestPermission = type === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (requestPermission.status !== 'granted') {
        Alert.alert(
            'Permission Denied',
            `Please enable ${type === 'camera' ? 'Camera' : 'Gallery'} access in Settings to continue.`,
            [
                {
                    text: "Cancel",
                    style: "cancel"
                },
                {
                    text: "Settings",
                    style: "default",
                    onPress: openAppSettings
                }
            ]
        );
        return false;
    }

    return true;
};

export const useImagePicker = () => {
    const [assets, setAssets] = useState<PickedAsset[]>([]);
    const [loading, setLoading] = useState(false);

    const pick = useCallback(async ({
        from,
        mediaTypes = ['images', 'videos'],
        allowsMultiple = false,
        aspectRatio,
    }: PickerOptions) => {
        try {
            setLoading(true);

            const hasPermission = await checkPermission(from);
            if (!hasPermission) return;

            const pickerOptions = {
                mediaTypes,
                allowsEditing: true,
                quality: 1,
                aspect: aspectRatio,
                ...(from === 'gallery' && { allowsMultipleSelection: allowsMultiple })
            };

            const result = from === 'camera'
                ? await ImagePicker.launchCameraAsync(pickerOptions)
                : await ImagePicker.launchImageLibraryAsync(pickerOptions);

            if (!result.canceled && result.assets.length > 0) {
                const mapped = result.assets.map(mapAssetToPickedAsset)
                setAssets(mapped);
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
            Alert.alert('Error', `Failed to pick media: ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    }, []);

    const clearAssets = useCallback(() => setAssets([]), []);

    return {
        assets,
        loading,
        pick,
        clearAssets,
    };
};
