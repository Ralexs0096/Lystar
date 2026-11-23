const { withNxMetro } = require('@nx/expo');
// Expo SDK 55+ ships Metro via `@expo/metro`. `getDefaultConfig` and
// `mergeConfig` must come from the Expo-provided Metro instance.
const { getDefaultConfig } = require('expo/metro-config');
const { mergeConfig } = require('@expo/metro/metro-config');
const { withNativeWind } = require('nativewind/metro');

const defaultConfig = getDefaultConfig(__dirname);
const { assetExts, sourceExts } = defaultConfig.resolver;

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const customConfig = {
  cacheVersion: '@lystar/lystar-client',
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },
  resolver: {
    assetExts: [...assetExts.filter((ext) => ext !== 'svg'), 'wasm'],
    sourceExts: [...sourceExts, 'cjs', 'mjs', 'svg', 'sql'],
  },
};

const path = require('path');

const config = withNativeWind(
  withNxMetro(mergeConfig(defaultConfig, customConfig), {
    // Change this to true to see debugging info.
    // Useful if you have issues resolving modules
    debug: false,
    // all the file extensions used for imports other than 'ts', 'tsx', 'js', 'jsx', 'json'
    extensions: [],
    // Specify folders to watch, in addition to Nx defaults (workspace libraries and node_modules)
    watchFolders: [],
  }),
  {
    // Anchored to __dirname: nativewind resolves these against process.cwd(),
    // which is not guaranteed to be the app directory in an Nx workspace.
    input: path.resolve(__dirname, 'global.css'),
    configPath: path.resolve(__dirname, 'tailwind.config.js'),
    typescriptEnvPath: path.resolve(__dirname, 'nativewind-env.d.ts'),
  },
);

// Nx's `withNxMetro` replaces expo's default `nodeModulesPaths` with only the
// workspace root. Restore the app-local entry so app-local packages resolve
// and expo-doctor's metro-config check passes.
config.resolver.nodeModulesPaths = [
  ...new Set([
    ...(config.resolver.nodeModulesPaths ?? []),
    path.resolve(__dirname, 'node_modules'),
  ]),
];

module.exports = config;
