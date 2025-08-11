const fs = require("fs/promises");
const path = require("path");
const { LOGS_DIR } = require("../config/path");
const writeLogs = () => {
  setInterval(async () => {
    await fs.appendFile(
      path.join(LOGS_DIR, "log.txt"),
      new Date().toUTCString() + "\r\n"
    );
  }, 1000);
};

writeLogs();
