/**
 * ImageViewer Component
 * 
 * Displays an image with gesture-based zoom and pan capabilities.
 * Integrates useImageGestures hook for all gesture handling.
 */

import React from 'react';
import {
    View,
    TouchableOpacity,
    Text,
    StyleSheet,
    Dimensions,
    StatusBar,
} from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { GestureDetector } from 'react-native-gesture-handler';
import { useImageGestures } from '../gestures/useImageGestures';

interface Props {
    imageUri: string | null;
    onPickImage: () => void;
}

const { width, height } = Dimensions.get('window');

export default function ImageViewer({ imageUri, onPickImage }: Props) {
    const { gesture, animatedStyle, reset, scale } = useImageGestures();

    // Scale indicator visibility (shows when zoomed)
    const scaleIndicatorStyle = useAnimatedStyle(() => ({
        opacity: scale.value > 1 ? 1 : 0,
    }));

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#000" />

            {/* Header with action buttons */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.button} onPress={onPickImage}>
                    <Text style={styles.buttonText}>
                        {imageUri ? '📷 Change' : '📷 Pick Image'}
                    </Text>
                </TouchableOpacity>

                {imageUri && (
                    <TouchableOpacity style={styles.resetButton} onPress={reset}>
                        <Text style={styles.buttonText}>🔄 Reset</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Image display area with gestures */}
            {imageUri ? (
                <View style={styles.imageContainer}>
                    <GestureDetector gesture={gesture}>
                        <Animated.Image
                            source={{ uri: imageUri }}
                            style={[styles.image, animatedStyle]}
                            resizeMode="contain"
                        />
                    </GestureDetector>

                    {/* Zoom level indicator */}
                    <Animated.View style={[styles.indicator, scaleIndicatorStyle]}>
                        <Text style={styles.indicatorText}>Zoomed</Text>
                    </Animated.View>
                </View>
            ) : (
                // Placeholder with instructions
                <View style={styles.placeholder}>
                    <Text style={styles.placeholderTitle}>
                        👆 Tap "Pick Image" to start
                    </Text>
                    <View style={styles.instructions}>
                        <Text style={styles.instructionText}>
                            ✓ Pinch to zoom from any point
                        </Text>
                        <Text style={styles.instructionText}>
                            ✓ Pan to move when zoomed
                        </Text>
                        <Text style={styles.instructionText}>
                            ✓ Double-tap to reset
                        </Text>
                    </View>
                </View>
            )}

            {/* Footer with tips */}
            {imageUri && (
                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        💡 Pinch any corner • Pan when zoomed • Double-tap resets
                    </Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        padding: 16,
        backgroundColor: '#1a1a1a',
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    button: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        minWidth: 140,
        alignItems: 'center',
    },
    resetButton: {
        backgroundColor: '#FF3B30',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        minWidth: 140,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    imageContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    image: {
        width,
        height: height - 150,
    },
    indicator: {
        position: 'absolute',
        top: 20,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    indicatorText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    placeholderTitle: {
        color: '#888',
        fontSize: 20,
        textAlign: 'center',
        marginBottom: 40,
    },
    instructions: {
        alignItems: 'flex-start',
    },
    instructionText: {
        color: '#666',
        fontSize: 16,
        marginVertical: 6,
    },
    footer: {
        padding: 12,
        backgroundColor: '#1a1a1a',
        borderTopWidth: 1,
        borderTopColor: '#333',
    },
    footerText: {
        color: '#888',
        fontSize: 13,
        textAlign: 'center',
    },
});
