# React Native Image Gesture App

**Advanced gesture-based image manipulation with focal point zoom**

A production-ready React Native application demonstrating professional-grade gesture handling with pinch-to-zoom, pan, and dynamic zoom origin (focal point scaling).

---

## 📋 Requirements Coverage

| ID  | Requirement             | Status      | Implementation                                      |
| --- | ----------------------- | ----------- | --------------------------------------------------- |
| 1   | Image Selection         | ✅ Complete | `useImagePicker` hook + `react-native-image-picker` |
| 2   | Pinch-to-Zoom           | ✅ Complete | `Gesture.Pinch()` with 1x-4x range                  |
| 3   | Pan/Drag                | ✅ Complete | `Gesture.Pan()` active when scale > 1               |
| 4   | Simultaneous Gestures   | ✅ Complete | `Gesture.Simultaneous()` + `Gesture.Race()`         |
| 5   | **Focal Point Scaling** | ✅ Complete | **Custom algorithm - see below**                    |
| 6   | Gesture Persistence     | ✅ Complete | State saved on gesture end                          |
| 7   | Reset Function          | ✅ Complete | Button + double-tap gesture                         |

---

## 🎯 Focal Point Scaling - Technical Explanation

### The Challenge

When a user pinches an image, the zoom should originate from **where their fingers are**, not from the image center. If they pinch the top-left corner, that corner must remain stationary under their fingers as the image scales.

### The Solution

#### Mathematical Approach

```
Given:
- focalX, focalY = screen coordinates where user pinches
- width, height = screen dimensions
- savedScale = scale at gesture start
- newScale = current scale during pinch

Calculate:
1. offsetX = focalX - (width / 2)
   offsetY = focalY - (height / 2)
   → Distance of focal point from screen center

2. scaleChange = newScale / savedScale
   → How much the scale has changed (e.g., 1.0 → 2.0 = 2x)

3. translateX = savedTranslateX + offsetX * (1 - scaleChange)
   translateY = savedTranslateY + offsetY * (1 - scaleChange)
   → Adjust translation to keep focal point stationary
```

#### Why This Works

When an image scales by factor `S` around its center, a point at distance `D` from center moves to distance `D * S`. To keep the focal point stationary:

- **Natural movement:** Point moves by `D * (S - 1)`
- **Compensation needed:** Translate by `-D * (S - 1)` = `D * (1 - S)`
- **Result:** Point stays at original screen position!

#### Example

User pinches 100px to the right of screen center, zooming from 1x to 2x:

```
Without focal point:
- Point at 100px moves to 200px (2x farther)
- ❌ Focal point drifts away

With focal point:
- Calculate: offsetX = 100
- Calculate: scaleChange = 2.0 / 1.0 = 2
- Adjust: translateX += 100 * (1 - 2) = -100px
- Image shifts left by 100px
- ✅ Point stays at 100px on screen!
```

### Code Implementation

```typescript
// src/gestures/useImageGestures.ts

const pinchGesture = Gesture.Pinch()
  .onStart(event => {
    // 1. Capture focal point at gesture start
    savedScale.value = scale.value;
    savedTranslateX.value = translateX.value;
    savedTranslateY.value = translateY.value;
    focalX.value = event.focalX; // ← Focal point X
    focalY.value = event.focalY; // ← Focal point Y
  })
  .onUpdate(event => {
    // 2. Calculate new scale
    const newScale = Math.max(
      MIN_SCALE,
      Math.min(MAX_SCALE, savedScale.value * event.scale),
    );

    // 3. Calculate offset from screen center
    const offsetX = focalX.value - width / 2;
    const offsetY = focalY.value - height / 2;

    // 4. Calculate scale change
    const scaleChange = newScale / savedScale.value;

    // 5. Apply focal point formula
    translateX.value = savedTranslateX.value + offsetX * (1 - scaleChange);
    translateY.value = savedTranslateY.value + offsetY * (1 - scaleChange);

    // 6. Update scale
    scale.value = newScale;
  });
```

---

## 🏗️ Architecture

```
App.tsx
  └─ GestureHandlerRootView (required wrapper)
      └─ HomeScreen
          └─ ImageViewer
              ├─ useImageGestures() hook
              │   ├─ Pinch gesture (focal point zoom)
              │   ├─ Pan gesture (drag when zoomed)
              │   ├─ Double-tap gesture (reset)
              │   └─ Gesture composition
              └─ useImagePicker() hook
```

### Key Files

```
src/
├── gestures/
│   └── useImageGestures.ts     # Core gesture logic
├── components/
│   └── ImageViewer.tsx          # UI component
├── hooks/
│   └── useImagePicker.ts        # Image selection
├── screens/
│   └── HomeScreen.tsx           # Main screen
└── utils/
    └── constants.ts             # Configuration
```

---

## 🚀 Setup & Installation

### Prerequisites

- Node.js 18+
- React Native CLI
- Android Studio (for Android) or Xcode 16.1+ (for iOS)
- Physical device or emulator

### Install Dependencies

```bash
cd ImageGestureApp
npm install
```

### iOS Setup

```bash
cd ios
pod install
cd ..
```

### Android Setup

Ensure `local.properties` has your SDK path:

```properties
sdk.dir=/Users/YOUR_USERNAME/Library/Android/sdk
```

---

## 📱 Running the App

### Android

```bash
# Start Metro bundler
npm start

# In another terminal, run on Android
npx react-native run-android
```

### iOS

```bash
# Start Metro bundler
npm start

# In another terminal, run on iOS
npx react-native run-ios
```

### Physical Device (Android)

```bash
# Enable USB debugging on your phone
# Connect via USB

# Verify connection
adb devices

# Configure port forwarding
adb reverse tcp:8081 tcp:8081

# Install and run
npx react-native run-android
```

---

## 🧪 Testing Checklist

### Requirement 1: Image Selection

- [ ] Tap "Pick Image" button
- [ ] Gallery/camera roll opens
- [ ] Select an image
- [ ] Image displays correctly

### Requirement 2: Pinch-to-Zoom

- [ ] Pinch outward - image zooms in
- [ ] Pinch inward - image zooms out
- [ ] Cannot zoom below 1x (MIN_SCALE)
- [ ] Cannot zoom above 4x (MAX_SCALE)

### Requirement 3: Pan/Drag

- [ ] Pan does NOT work at 1x scale
- [ ] Zoom to 2x
- [ ] Pan with one finger - image moves
- [ ] Movement is smooth and responsive

### Requirement 4: Simultaneous Gestures

- [ ] Start pinching
- [ ] While pinching, start panning
- [ ] Both gestures work together
- [ ] No conflicts or jank

### Requirement 5: Focal Point Scaling ⭐

- [ ] Pinch at **top-left corner** - corner stays under fingers
- [ ] Pinch at **center** - center stays stationary
- [ ] Pinch at **bottom-right corner** - corner stays under fingers
- [ ] Pinch at **random locations** - focal point doesn't drift
- [ ] **This is the key differentiator!**

### Requirement 6: Gesture Persistence

- [ ] Zoom to 2x
- [ ] Lift fingers
- [ ] Scale remains 2x (doesn't reset)
- [ ] Pan image
- [ ] Lift fingers
- [ ] Position persists

### Requirement 7: Reset Function

- [ ] Zoom and pan image
- [ ] Tap "Reset" button - smooth animation to 1x, centered
- [ ] Zoom and pan again
- [ ] Double-tap anywhere - smooth animation to reset

---

## 📦 Dependencies

```json
{
  "react-native": "0.83.1",
  "react-native-gesture-handler": "^2.22.1",
  "react-native-reanimated": "^4.2.1",
  "react-native-worklets": "^0.7.0",
  "react-native-image-picker": "^7.1.2",
  "react-native-safe-area-context": "^5.2.0"
}
```

---

## 🐛 Troubleshooting

### App Won't Build (Android)

```bash
cd android
./gradlew clean
cd ..
npm start -- --reset-cache
npx react-native run-android
```

### "Unable to load script" Error

```bash
# Ensure Metro is running
npm start

# Ensure port forwarding (Android)
adb reverse tcp:8081 tcp:8081

# Restart app
adb shell am force-stop com.imagegestureapp
adb shell am start -n com.imagegestureapp/.MainActivity
```

### Gestures Not Working

- Ensure `GestureHandlerRootView` wraps your app in `App.tsx`
- Check that you're testing on a physical device (simulator multi-touch is limited)
- Verify no other gesture handlers are interfering

### iOS Build Errors

- Ensure Xcode 16.1+ (required for React Native 0.83)
- Run `pod install` in `ios/` directory
- Clean build: Product → Clean Build Folder in Xcode

---

## 📄 License

MIT

---

## 👤 Author

Interview Assignment - React Native Gesture Handling Expert

---

## 🎓 Learning Resources

- [React Native Reanimated Docs](https://docs.swmansion.com/react-native-reanimated/)
- [Gesture Handler Docs](https://docs.swmansion.com/react-native-gesture-handler/)
- [Focal Point Math Explanation](./FOCAL_POINT_MATH.md)

---

**Built with ❤️ for smooth, professional gesture handling**
