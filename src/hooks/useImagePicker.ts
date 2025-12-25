import { useState } from 'react';
import { launchImageLibrary } from 'react-native-image-picker';

export function useImagePicker() {
    const [imageUri, setImageUri] = useState<string | null>(null);

    const pickImage = () => {
        launchImageLibrary({ mediaType: 'photo' }, response => {
            if (response.assets?.[0]?.uri) {
                setImageUri(response.assets[0].uri);
            }
        });
    };

    return {
        imageUri,
        pickImage,
    };
}
