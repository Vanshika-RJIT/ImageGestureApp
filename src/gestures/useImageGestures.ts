/**
 * useImageGestures Hook
 * 
 * Handles pinch-to-zoom, pan, and double-tap gestures for image manipulation.
 * Core feature: Focal point scaling - image zooms from where user pinches.
 * */

import { Dimensions } from 'react-native';
import {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
} from 'react-native-reanimated';
import { Gesture } from 'react-native-gesture-handler';
import { MIN_SCALE, MAX_SCALE } from '../utils/constants';

const { width, height } = Dimensions.get('window');

// Spring animation configuration for smooth, natural feel
const SPRING_CONFIG = {
    damping: 20,
    stiffness: 150,
};

export function useImageGestures() {
    // Current transform values (live state)
    const scale = useSharedValue(1);
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);

    // Saved state at gesture start (for delta calculations)
    const savedScale = useSharedValue(1);
    const savedTranslateX = useSharedValue(0);
    const savedTranslateY = useSharedValue(0);

    // Focal point coordinates (where user pinches)
    const focalX = useSharedValue(0);
    const focalY = useSharedValue(0);

    /**
     * PINCH-TO-ZOOM with FOCAL POINT SCALING
     * Requirements: 2 (Pinch) & 5 (Focal Point)
     * 
     * Key Math:
     * - Focal point = where fingers meet on screen
     * - Offset = focal point distance from screen center
     * - When scale changes by factor S, point at distance D moves by D*(S-1)
     * - To keep focal point still: adjust translation by -D*(S-1)
     */
    const pinchGesture = Gesture.Pinch()
        .onStart((event) => {
            // Capture state at gesture start
            savedScale.value = scale.value;
            savedTranslateX.value = translateX.value;
            savedTranslateY.value = translateY.value;
            focalX.value = event.focalX;
            focalY.value = event.focalY;
        })
        .onUpdate((event) => {
            // Calculate new scale (clamped between MIN and MAX)
            const newScale = Math.max(
                MIN_SCALE,
                Math.min(MAX_SCALE, savedScale.value * event.scale)
            );

            // Distance of focal point from screen center
            const offsetX = focalX.value - width / 2;
            const offsetY = focalY.value - height / 2;

            // How much scale changed from gesture start
            const scaleChange = newScale / savedScale.value;

            /**
             * FOCAL POINT FORMULA:
             * newTranslate = savedTranslate + offset * (1 - scaleChange)
             * 
             * Example: If scaling 1x → 2x at point 100px from center:
             * - Without adjustment: point moves 100px away (2x distance)
             * - With adjustment: translate by 100 * (1 - 2) = -100px
             * - Result: point stays at original screen position!
             */
            translateX.value = savedTranslateX.value + offsetX * (1 - scaleChange);
            translateY.value = savedTranslateY.value + offsetY * (1 - scaleChange);
            scale.value = newScale;
        })
        .onEnd(() => {
            // Reset if zoomed out too far
            if (scale.value < MIN_SCALE) {
                scale.value = withSpring(MIN_SCALE, SPRING_CONFIG);
                translateX.value = withSpring(0, SPRING_CONFIG);
                translateY.value = withSpring(0, SPRING_CONFIG);
            }

            // Save final state for next gesture (Requirement 6: Persistence)
            savedScale.value = scale.value;
            savedTranslateX.value = translateX.value;
            savedTranslateY.value = translateY.value;
        });

    /**
     * PAN GESTURE (Drag)
     * Requirement 3: Pan when zoomed
     * Only active when scale > 1 (image is zoomed)
     */
    const panGesture = Gesture.Pan()
        .onStart(() => {
            savedTranslateX.value = translateX.value;
            savedTranslateY.value = translateY.value;
        })
        .onUpdate((event) => {
            if (scale.value > 1) {
                translateX.value = savedTranslateX.value + event.translationX;
                translateY.value = savedTranslateY.value + event.translationY;
            }
        })
        .onEnd(() => {
            // Save for persistence
            savedTranslateX.value = translateX.value;
            savedTranslateY.value = translateY.value;
        });

    /**
     * DOUBLE-TAP RESET
     * Requirement 7: Reset gesture
     */
    const doubleTapGesture = Gesture.Tap()
        .numberOfTaps(2)
        .onEnd(() => {
            scale.value = withSpring(1, SPRING_CONFIG);
            translateX.value = withSpring(0, SPRING_CONFIG);
            translateY.value = withSpring(0, SPRING_CONFIG);
            savedScale.value = 1;
            savedTranslateX.value = 0;
            savedTranslateY.value = 0;
        });

    /**
     * GESTURE COMPOSITION
     * Requirement 4: Simultaneous gestures
     * 
     * Structure:
     * - Race: Double-tap OR (Pinch + Pan)
     * - Simultaneous: Pinch and Pan work together
     */
    const composedGesture = Gesture.Race(
        doubleTapGesture,
        Gesture.Simultaneous(pinchGesture, panGesture)
    );

    /**
     * ANIMATED STYLE
     * Converts shared values to CSS transforms
     */
    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
            { scale: scale.value },
        ],
    }));

    /**
     * RESET FUNCTION (programmatic)
     * For "Reset" button - Requirement 7
     */
    const reset = () => {
        scale.value = withSpring(1, SPRING_CONFIG);
        translateX.value = withSpring(0, SPRING_CONFIG);
        translateY.value = withSpring(0, SPRING_CONFIG);
        savedScale.value = 1;
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
    };

    return {
        gesture: composedGesture,
        animatedStyle,
        reset,
        scale,
    };
}
