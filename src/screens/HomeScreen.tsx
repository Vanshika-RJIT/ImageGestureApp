import React from 'react';
import { View, StyleSheet } from 'react-native';
import ImageViewer from '../components/ImageViewer';
import { useImagePicker } from '../hooks/useImagePicker';

export default function HomeScreen() {
    const { imageUri, pickImage } = useImagePicker();

    return (
        <View style={styles.container}>
            <ImageViewer imageUri={imageUri} onPickImage={pickImage} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
});
