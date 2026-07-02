// Re-exports the library's own official in-memory Jest mock, so tests
// don't hit "Native module is null" warnings when reading/writing storage.
module.exports = require('@react-native-async-storage/async-storage/jest');
