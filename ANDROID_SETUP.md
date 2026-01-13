# Android SDK Setup Guide

## Problem
You're getting this error when trying to run Expo on Android:
```
Failed to resolve the Android SDK path. Default install location not found: /Users/macbook/Library/Android/sdk. Use ANDROID_HOME to set the Android SDK location.
Error: spawn adb ENOENT
```

## Solutions

### Option 1: Use Expo Go (Recommended for Development - No SDK Required)

The easiest way to develop with Expo is to use **Expo Go** app on your physical device:

1. **Install Expo Go** on your Android/iOS device:
   - Android: [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - iOS: [App Store](https://apps.apple.com/app/expo-go/id982107779)

2. **Start Expo development server:**
   ```bash
   cd frontend
   npm start
   ```

3. **Scan the QR code** with Expo Go app (Android) or Camera app (iOS)

**No Android SDK needed!** This is the recommended approach for Expo development.

---

### Option 2: Install Android SDK (Required for Native Builds)

If you need to build native Android apps or use Android emulator, follow these steps:

#### Step 1: Install Android Studio

1. Download and install [Android Studio](https://developer.android.com/studio)
2. During installation, make sure to install:
   - Android SDK
   - Android SDK Platform
   - Android Virtual Device (AVD)

#### Step 2: Set Environment Variables

After installing Android Studio, add these to your `~/.zshrc` file:

```bash
# Android SDK
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
```

#### Step 3: Apply Changes

```bash
source ~/.zshrc
```

#### Step 4: Verify Installation

```bash
# Check if adb is available
adb --version

# Check if ANDROID_HOME is set
echo $ANDROID_HOME
```

#### Step 5: Create Android Virtual Device (AVD)

1. Open Android Studio
2. Go to **Tools > Device Manager**
3. Click **Create Device**
4. Select a device (e.g., Pixel 5)
5. Download a system image (e.g., Android 13)
6. Finish the setup

#### Step 6: Run Expo on Android

```bash
cd frontend
npm run android
```

---

### Option 3: Install Android SDK Command Line Tools Only (Without Android Studio)

If you prefer not to install the full Android Studio:

1. **Download Android SDK Command Line Tools:**
   ```bash
   mkdir -p ~/Library/Android/sdk
   cd ~/Library/Android/sdk
   ```

2. **Download the command line tools** from [Android Developer](https://developer.android.com/studio#command-tools)

3. **Extract and set up:**
   ```bash
   unzip commandlinetools-mac-*.zip
   mkdir -p cmdline-tools/latest
   mv cmdline-tools/* cmdline-tools/latest/ 2>/dev/null || true
   ```

4. **Install SDK components:**
   ```bash
   export ANDROID_HOME=$HOME/Library/Android/sdk
   $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager "platform-tools" "platforms;android-33" "build-tools;33.0.0"
   ```

5. **Add to ~/.zshrc:**
   ```bash
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin
   ```

---

## Quick Fix for Current Session

If you just want to test quickly, you can set the environment variable for the current terminal session:

```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

However, this will only work for the current terminal session. For a permanent solution, use Option 2 or 3 above.

---

## Troubleshooting

### Check if SDK is installed:
```bash
ls -la ~/Library/Android/sdk
```

### Find Android SDK location (if installed via Android Studio):
```bash
# Android Studio usually installs SDK here:
ls -la ~/Library/Android/sdk

# Or check Android Studio preferences:
# Android Studio > Preferences > Appearance & Behavior > System Settings > Android SDK
```

### Verify adb is accessible:
```bash
which adb
adb --version
```

---

## Recommendation

For **Expo development**, use **Option 1 (Expo Go)** - it's the fastest and doesn't require any SDK installation.

Only install Android SDK if you need to:
- Build native Android apps
- Use Android emulator
- Test native modules
