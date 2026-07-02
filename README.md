# Aligner

Aligner is an Android app that teaches the seven fundamental principles of visual design - not through reading, but by actually fixing things. Each level drops you into a broken layout and asks you to correct it using touch gestures. A live score tells you how close you are to the solution, and once you cross the threshold the principle behind it gets explained.

The seven principles covered are Emphasis, Balance & Alignment, Contrast, Repetition, Proportion, Movement, and White Space.

Built with React Native. The design is intentionally minimal.

---

<img src="https://i.ibb.co/qLgXdFt3/aligner-icon.png" alt="aligner_icon" width="300"/>

---

## Getting started

You'll need Node.js 22+, pnpm, and Android Studio (with an emulator set up or a physical device connected).

```sh
git clone <repo-url>
cd Aligner

pnpm install
cd aligner && pnpm install
```

### Running the app

Start Metro in one terminal:

```sh
cd aligner
pnpm start
```

Then in a second terminal:

```sh
pnpm android
```

Or open `aligner/android/` in Android Studio and hit Run - just make sure Metro is already running first.

### Tests & linting

```sh
# Root tests (version scripts)
pnpm test

# App tests
cd aligner && pnpm test

# Lint
cd aligner && pnpm lint
```

---

## Running in Android Studio step by step

1. Open Android Studio and choose **Open**, then navigate to `aligner/android/`
2. Wait for the Gradle sync to finish
3. In a separate terminal, start the Metro bundler: `cd aligner && pnpm start`
4. Press **Run ▶** or `Shift+F10` to build and deploy

Make sure either an AVD is running or a physical device is connected with USB debugging on before you hit Run.

---

## Project layout

```
Aligner/
├── aligner/              # the React Native app
│   ├── App.tsx
│   ├── index.js
│   ├── android/
│   └── __tests__/
├── scripts/              # version bumping and release automation
└── template.config.js
```

---

## Contributors

- Tara Detlefsen
- Lara Senger
- Philipp Wisser

---

## License

You can use this project under MIT License.

---

## Third Party Content

Music: [Calming Zen by prettyjohn1](https://pixabay.com/music/meditationspiritual-calming-zen-537655/) under Pixabay License

| Sound           | Source                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| Button          | [Pixabay](https://pixabay.com/de/sound-effects/film-spezialeffekte-soft-app-button-tap-sound-5-547873/) |
| Soft Transition | [Pixabay](https://pixabay.com/de/sound-effects/film-spezialeffekte-soft-transition-338894/)             |

---

## Use of AI Tools

AI tools (Claude Code with Sonnet 5) were used throughout this project's development, including for code generation, refactoring, translations, and debugging.

---

_University of Lübeck - Interaktive Systeme SoSe26_
