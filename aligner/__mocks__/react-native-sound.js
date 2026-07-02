// Manual Jest mock for react-native-sound.
// The real package reaches for its native module the moment it's imported
// (to wire up a NativeEventEmitter), which has no native counterpart under
// Jest and throws "doesn't seem to be linked". This mock reproduces just
// the instance/static API this app actually calls.
class Sound {
  constructor(_filename, _basePath, onLoad) {
    this._playing = false;
    this._volume = 1;
    if (onLoad) setTimeout(() => onLoad(null), 0);
  }

  static setCategory() {}

  isLoaded() {
    return true;
  }

  setVolume(v) {
    this._volume = v;
    return this;
  }

  setNumberOfLoops() {
    return this;
  }

  play(onEnd) {
    this._playing = true;
    if (onEnd) onEnd(true);
    return this;
  }

  pause(cb) {
    this._playing = false;
    if (cb) cb();
    return this;
  }

  stop(cb) {
    this._playing = false;
    if (cb) cb();
    return this;
  }

  release() {}

  isPlaying() {
    return this._playing;
  }
}

Sound.MAIN_BUNDLE = 'MAIN_BUNDLE';

module.exports = Sound;
module.exports.default = Sound;
