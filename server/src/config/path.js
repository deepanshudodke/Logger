const path = require("path");

const ROOT_DIR = path.resolve(__dirname, "../..");
const LOGS_DIR = path.join(ROOT_DIR, "src/logs");
const LOG_FILE = path.join(LOGS_DIR, "log.txt");
module.exports = {
  ROOT_DIR,
  LOGS_DIR,
  LOG_FILE,
};
