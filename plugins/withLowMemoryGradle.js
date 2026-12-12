// plugins/withLowMemoryGradle.js
//
// Keeps Android builds within the memory of an EAS build machine (16 GB). Gradle used
// to run several native (C++) compiles at once, each with one compiler per CPU core,
// next to the Kotlin compiler; at the peak the machine ran out of memory and the build
// died with "Gradle build daemon disappeared unexpectedly". Running one heavy task at a
// time and capping the Kotlin compiler's memory is slower but stays well under the limit.

const { withGradleProperties } = require("expo/config-plugins");

const SETTINGS = {
  // One Gradle task at a time, so native compiles never run side by side.
  "org.gradle.workers.max": "1",
  // The Kotlin compiler runs in its own process; give it a fixed, modest heap.
  "kotlin.daemon.jvmargs": "-Xmx2g -XX:MaxMetaspaceSize=512m",
};

module.exports = function withLowMemoryGradle(config) {
  return withGradleProperties(config, (cfg) => {
    for (const [key, value] of Object.entries(SETTINGS)) {
      cfg.modResults = cfg.modResults.filter(
        (item) => !(item.type === "property" && item.key === key)
      );
      cfg.modResults.push({ type: "property", key, value });
    }
    return cfg;
  });
};
