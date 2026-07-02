// Manual Jest mock for react-native-shake — see __mocks__/react-native-sound.js
// for why this is necessary (native module access at import time).
const RNShake = {
  addListener: () => ({remove: () => {}}),
  removeAllListeners: () => {},
};

module.exports = RNShake;
module.exports.default = RNShake;
