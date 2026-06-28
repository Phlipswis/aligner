import {Platform} from 'react-native';
import Sound from 'react-native-sound';

function filename(name: string) {
  return Platform.OS === 'android' ? `asset:/${name}` : name;
}

// ── click ──────────────────────────────────────────────────────────────────
let clickSound: Sound | null = null;
let clickLoading = false;
let currentVolume = 0.88;

function ensureClickLoaded() {
  if (clickSound || clickLoading) return;
  clickLoading = true;
  clickSound = new Sound(filename('button_click.mp3'), Sound.MAIN_BUNDLE, (err: unknown) => {
    clickLoading = false;
    if (err) { console.warn('button_click load error', err); clickSound = null; return; }
    clickSound?.setVolume(currentVolume);
  });
}

export function setSfxVolume(v: number) {
  currentVolume = v;
  clickSound?.setVolume(v);
  transitionSound?.setVolume(v);
}

export function playClick() {
  if (currentVolume === 0) return;
  ensureClickLoaded();
  const s = clickSound;
  if (!s?.isLoaded()) return;
  s.stop(() => s.play());
}

// ── transition ─────────────────────────────────────────────────────────────
let transitionSound: Sound | null = null;
let transitionLoading = false;

function ensureTransitionLoaded() {
  if (transitionSound || transitionLoading) return;
  transitionLoading = true;
  transitionSound = new Sound(filename('soft_transition.mp3'), Sound.MAIN_BUNDLE, (err: unknown) => {
    transitionLoading = false;
    if (err) { console.warn('soft_transition load error', err); transitionSound = null; return; }
    transitionSound?.setVolume(currentVolume);
  });
}

export function playTransition() {
  if (currentVolume === 0) return;
  ensureTransitionLoaded();
  const s = transitionSound;
  if (!s?.isLoaded()) return;
  s.stop(() => s.play());
}

// Eagerly load all sounds at module init so they are ready before the first press.
ensureClickLoaded();
ensureTransitionLoaded();
