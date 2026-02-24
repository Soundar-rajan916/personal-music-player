# 🎵 Personal Music Player

A **React Native (Expo)** mobile app for streaming Tamil music, powered by the JioSaavn internal API — no backend required for Android/iOS.

---

## ✨ Features

- 🏠 **Home Screen** — Curated Tamil music categories (Trending, Love, Party, A.R. Rahman, Anirudh, Ilaiyaraaja, 90s Retro & more)
- 🔍 **Search** — Search any song from JioSaavn's vast library
- ▶️ **Music Player** — Full-featured persistent player with play/pause, seek slider, and track info
- 🕑 **History** — Track your recently played songs
- 📂 **Playlists** — Create and manage custom playlists
- 🔐 **Client-side URL decryption** — DES-ECB decryption of JioSaavn media URLs (no external server)
- 🎨 **Dark Neon Theme** — `#0F172A` Dark Navy background with `#22D3EE` Neon Cyan accents

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React Native 0.81 + Expo 54 | Cross-platform mobile framework |
| React Navigation (Material Top Tabs) | Bottom tab navigation with swipe support |
| expo-av | Audio streaming & playback |
| expo-file-system | Local file management |
| expo-linear-gradient | UI gradient effects |
| AsyncStorage | Persisting history & playlists |
| crypto-js | DES-ECB decryption of media URLs |
| lucide-react-native | Icons |

---

## 📁 Project Structure

```
frontend/
├── App.js                        # Root component, navigation setup
├── index.js                      # Entry point
├── app.json                      # Expo app configuration
├── eas.json                      # EAS Build configuration
├── src/
│   ├── screens/
│   │   ├── HomeScreen.js         # Curated Tamil music categories
│   │   ├── SearchScreen.js       # Song search
│   │   ├── HistoryScreen.js      # Recently played songs
│   │   └── PlaylistsScreen.js    # Playlist management
│   ├── components/
│   │   ├── Player.js             # Persistent music player bar
│   │   └── AddToPlaylistModal.js # Add song to playlist modal
│   └── utils/
│       ├── api.js                # JioSaavn API client + URL decryption
│       ├── PlayerContext.js      # Global player state (React Context)
│       └── PlaylistManager.js   # Playlist CRUD using AsyncStorage
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [Android Studio](https://developer.android.com/studio) (for Android emulator) or a physical device with **Expo Go**

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Soundar-rajan916/personal-music-player.git
cd personal-music-player

# 2. Install dependencies
npm install

# 3. Start the Expo development server
npm start
```

Scan the QR code with **Expo Go** (Android/iOS) or press `a` to launch on an Android emulator.

---

## 📱 Running on Devices

| Command | Target |
|---|---|
| `npm start` | Start Expo dev server (scan QR with Expo Go) |
| `npm run android` | Launch on Android emulator |
| `npm run ios` | Launch on iOS simulator (macOS only) |
| `npm run web` | Run in browser (uses local backend for CORS) |

---

## 🏗️ Building APK (EAS Build)

This project uses **Expo Application Services (EAS)** for building.

```bash
# Install EAS CLI
npm install -g eas-cli

# Log in to your Expo account
eas login

# Build a preview APK
eas build --profile preview --platform android
```

Build profiles are defined in [`eas.json`](./eas.json):
- **development** — Internal dev client build
- **preview** — Internal APK for testing
- **production** — Production build with auto-increment versioning

---

## 🔧 How It Works

### API & Audio Streaming

- On **Android/iOS**, the app calls `jiosaavn.com/api.php` directly (no CORS restrictions).
- On **Web**, API calls are proxied through a local backend server at `http://<local-ip>:3000/api` to bypass browser CORS.
- JioSaavn audio URLs are **DES-ECB encrypted**. The app decrypts them client-side using `crypto-js` and supports multiple quality levels:
  - 12 kbps, 48 kbps, 96 kbps, 160 kbps, **320 kbps**

### Color Theme

| Role | Color |
|---|---|
| Background | `#0F172A` (Dark Navy) |
| Primary Accent | `#22D3EE` (Neon Cyan) |
| Secondary Accent | `#F43F5E` (Neon Pink) |
| Text Primary | `#F8FAFC` (Almost White) |
| Text Secondary | `#94A3B8` (Muted Gray) |

---

## 📄 License

This project is for **personal/educational use only**.  
Music content and API are property of [JioSaavn](https://www.jiosaavn.com/). Use responsibly.
