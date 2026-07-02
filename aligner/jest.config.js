module.exports = {
  preset: '@react-native/jest-preset',
  // The preset's own transformIgnorePatterns assumes a flat node_modules
  // layout (`node_modules/react-native/...`) and only whitelists the core
  // `react-native`/`@react-native/*` packages. pnpm nests packages inside
  // `node_modules/.pnpm/<pkg>/node_modules/<pkg>/...`, so the first
  // "node_modules/" segment in that path never matches, and some
  // third-party `react-native-*` libraries (e.g. react-native-sound) ship
  // untranspiled TS/ESM source as their main entry. Scanning the rest of
  // the path for "react-native" anywhere covers both cases.
  transformIgnorePatterns: [
    'node_modules/(?!.*react-native)',
  ],
};
