module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      // precisa ser sempre o último plugin da lista
      "react-native-reanimated/plugin",
    ],
  };
};
