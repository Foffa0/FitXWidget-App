# FitXWidget

An Android app and home screen widget that show how busy a FitX studio is.

Built with Expo SDK 58 and React Native 0.88.

## Building with EAS

[EAS Build](https://docs.expo.dev/build/introduction/) compiles the app in Expo's cloud, so you don't need Android Studio, the Android SDK or Java on your computer.

### Requirements

- Node.js 22.13 or newer in the 22.x line, or 24.3 or newer in the 24.x line
- An [Expo account](https://expo.dev/signup) with access to this project

### One-time setup

1. Clone the repository and install the dependencies:

   ```bash
   git clone https://github.com/Foffa0/FitXWidget-App.git
   cd FitXWidget-App
   npm ci
   ```

2. Install the EAS CLI and log in:

   ```bash
   npm install -g eas-cli
   eas login
   ```

3. Check whether the Sentry variables already exist on EAS:

   ```bash
   eas env:list --environment preview
   eas env:list --environment production
   ```

   Release builds upload source maps to Sentry and need these variables:

   | Name | Value | Visibility |
   | --- | --- | --- |
   | `SENTRY_ORG` | Sentry organization slug | `plaintext` |
   | `SENTRY_PROJECT` | Sentry project slug | `plaintext` |
   | `SENTRY_AUTH_TOKEN` | Sentry auth token | `secret` |

   Local `.env` files are ignored by git and are not uploaded to EAS. Add any missing variable to both the `preview` and `production` environments, for example:

   ```bash
   eas env:set --name SENTRY_ORG --value <organization-slug> --environment preview --visibility plaintext
   ```

   Add the auth token on the project's **Environment variables** page on [expo.dev](https://expo.dev) to keep it out of your shell history. Never commit it.

   To build without Sentry uploads, set `SENTRY_DISABLE_AUTO_UPLOAD` to `true` instead.

### Build

Run the command for the build you need from the repository root:

| Profile | Command | Use it for |
| --- | --- | --- |
| `preview` | `eas build -p android --profile preview` | An APK to install directly on a phone |
| `development` | `eas build -p android --profile development` | A development client that loads code from your computer |
| `production` | `eas build -p android --profile production` | An app bundle (AAB) for Google Play |

The profiles are defined in [eas.json](eas.json).

On the first build, EAS asks about an Android keystore. If the project already has one, keep using it. Android only installs an update if it is signed with the same key as the installed app.

### Install the build

When the build finishes, EAS prints a link and a QR code. Open the link on your phone, download the APK and allow the installation when Android asks.

Then long-press the home screen, choose **Widgets** and add **FitX Widget**.

With a development build, start the local server and open the app on your phone:

```bash
npx expo start --dev-client
```

### Good to know

- **The `android/` folder is generated.** It is ignored by git, and EAS creates it for every build. Change native settings in `app.config.js` or `app.json`, because edits inside `android/` are lost.
- **Version numbers:** EAS stores the Android version code. The `preview` profile increases it automatically; `production` does not. Run `eas build:version:set -p android` before a production build if Google Play needs a higher one. The visible version is `version` in `app.json`.

### Troubleshooting

| Problem | What to do |
| --- | --- |
| The build fails during a Sentry upload | Check the three Sentry variables for that environment, or set `SENTRY_DISABLE_AUTO_UPLOAD` to `true`. |
| "App not installed" on the phone | The installed app was probably signed with a different key. Uninstall it first. This deletes the app's saved data. |
| Package versions don't match | Run `npx expo install --check` and `npx expo-doctor`. |
| The build behaves as if it used old files | Add `--clear-cache` to the build command. |
