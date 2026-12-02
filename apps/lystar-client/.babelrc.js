module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      // `worklets`/`reanimated` disabled: `nativewind/babel` below already
      // registers react-native-reanimated/plugin (reanimated 4 forwards to
      // worklets) and this preset would otherwise auto-add the same transform
      // again.
      ['babel-preset-expo', { worklets: false, reanimated: false }],
      'nativewind/babel',
    ],
    plugins: [['inline-import', { extensions: ['.sql'] }]],
  };
};
