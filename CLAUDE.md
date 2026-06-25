# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Repo Is

This is `@react-native-community/template` — the official React Native community template used when running `react-native init`. It ships the `aligner/` directory (the actual app scaffold) plus automation scripts for version management and npm publishing.

## Commands

### Root-level (template tooling)
```sh
npm install       # install root devDependencies (jest, prettier, semver)
npm test          # run scripts/__tests__/*.js
npm run format    # prettier --write .
```

### Template app (inside `aligner/`)
```sh
npm install       # install template dependencies
npm test          # jest — runs aligner/__tests__/App.test.tsx
npm run lint      # eslint .
npm run start     # metro bundler
npm run android   # run on Android
npm run ios       # run on iOS
```

### Run a single test
```sh
# Root scripts tests
npx jest scripts/__tests__/bumpTemplateVersion-test.js

# Template tests
cd aligner && npx jest __tests__/App.test.tsx
```

### Version/release scripts
```sh
# Determine next template version given a react-native version
./scripts/bumpedTemplateVersion.sh <rn-version>

# Update react-native + @react-native/* versions in aligner/package.json
node ./scripts/updateReactNativeVersion.js <version>

# Bump the root package.json version (supports "nightly")
node ./scripts/updateTemplateVersion.js <version|nightly>
```

## Architecture

```
/
├── package.json              # @react-native-community/template package root
├── template.config.js        # Declares placeholderName: 'HelloWorld', templateDir: './template'
├── scripts/
│   ├── bumpedTemplateVersion.sh       # Determines next semver for the template
│   ├── updateReactNativeVersion.js    # Syncs react-native + @react-native/* versions
│   ├── updateTemplateVersion.js       # Bumps template package version (nightly-aware)
│   └── __tests__/
│       ├── bumpTemplateVersion-test.js
│       └── package_json-test.js       # Asserts @react-native/* versions are consistent
└── aligner/                 # The actual scaffold shipped to new RN projects
    ├── App.tsx               # Entry component; uses @react-native/new-app-screen + safe-area-context
    ├── index.js              # AppRegistry entry point
    ├── app.json              # App display name
    ├── _eslintrc.js          # Becomes .eslintrc.js (dotfiles use _ prefix in npm packages)
    ├── _gitignore            # Becomes .gitignore
    ├── _prettierrc.js        # Becomes .prettierrc.js
    ├── _watchmanconfig       # Becomes .watchmanconfig
    ├── android/              # Native Android project
    ├── ios/                  # Native iOS project
    └── __tests__/App.test.tsx
```

## Key Conventions

**Dotfile prefix**: Files in `aligner/` that should become dotfiles in generated projects are stored with a `_` prefix instead of `.` (e.g., `_gitignore` → `.gitignore`). This is an npm packaging constraint.

**Package manager**: The repo uses pnpm locally (see `pnpm-lock.yaml`) but CI uses plain `npm`. The template itself uses pnpm with `shamefully-hoist=true` in its `.npmrc`.

**Version alignment**: All `@react-native/` scoped packages in `aligner/package.json` must use the same version. The `package_json-test.js` enforces this. On stable branches (`*-stable`), `react-native` itself must also match.

**Release flow**: Releases are manually triggered from branches named `*-stable` via the `release.yaml` workflow. Nightlies publish automatically on every push to `main`.

**Template placeholders**: `HelloWorld` (package name) and `Hello App Display Name` (display title) are replaced by the RN CLI when scaffolding a new project.

## CI

- `tests.yaml` — runs on PRs and pushes to `main`; installs and tests both root and template
- `nightly.yaml` — triggers on push to `main`; publishes to npm with `--tag nightly`
- `release.yaml` — manually triggered from `*-stable` branches; supports dry-run mode
