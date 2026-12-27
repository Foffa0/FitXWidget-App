const { withProjectBuildGradle } = require('expo/config-plugins');

// The Android Gradle plugin defaults to CMake 3.22.1, whose bundled ninja can't create
// paths over 260 characters, so react-native-reanimated fails to compile on Windows.
// CMake 4.1.2 ships a ninja that supports long paths. Other systems, such as EAS Build,
// keep the default version.
const CMAKE_VERSION = '4.1.2';
const MARKER = '// withWindowsLongPaths';

const SNIPPET = `
${MARKER}
if (System.getProperty('os.name').toLowerCase().contains('windows')) {
  subprojects { project ->
    ['com.android.application', 'com.android.library'].each { pluginId ->
      project.plugins.withId(pluginId) {
        project.android.externalNativeBuild.cmake.version = '${CMAKE_VERSION}'
      }
    }
  }
}
`;

module.exports = (config) =>
  withProjectBuildGradle(config, (mod) => {
    const { contents } = mod.modResults;
    const anchor = 'apply plugin: "expo-root-project"';
    if (!contents.includes(MARKER)) {
      if (!contents.includes(anchor)) {
        throw new Error('withWindowsLongPaths: could not find the insertion point in android/build.gradle');
      }
      mod.modResults.contents = contents.replace(anchor, () => `${SNIPPET.trim()}\n\n${anchor}`);
    }
    return mod;
  });
