# V2 install notes

This build includes the Expo SDK 54 compatible dependencies in `package.json`, including `expo-crypto`, `expo-font`, `expo-linking`, `react-native-web` and `@expo/metro-runtime`.

For a clean installation on the Mac:

```bash
rm -rf node_modules package-lock.json
npm install
npm run typecheck
npm run lint
npm test
npx expo-doctor
```

Do not run `npx expo install --fix` or `npm audit fix --force` automatically. The dependency versions are intentionally pinned to the SDK 54 compatibility family. If Expo Doctor reports a specific package mismatch, inspect it before changing versions.

Start Android:

```bash
npx expo start --lan
```

Start web:

```bash
npx expo start --web --clear
```

For Android Expo Go, use the SDK 54-compatible client. The latest Expo Go client may target a newer SDK and reject this project.
