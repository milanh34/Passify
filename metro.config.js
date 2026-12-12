// metro.config.js
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// On a development computer, bundle with 2 worker processes instead of one per CPU
// thread: each worker is a separate Node process, and on a PC with 8 GB of RAM the
// default (7 workers) ran out of memory. Cloud builds (CI) keep the default.
if (!process.env.CI) {
  config.maxWorkers = 2;
}

module.exports = config;
