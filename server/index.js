const http = require("http");
const express = require("express");
const {
  HomePage,
  LogPage,
  sseHandler,
} = require("./src/Controllers/LogController");
const { LOGS_DIR, LOG_FILE } = require("./src/config/path");
const { watchFile } = require("./src/utility/log");
const PORT = 8000; // Define it in env file
const app = express();

app.get("/", HomePage);
app.get("/log", LogPage);
app.get("/stream-logs", sseHandler);
const server = http.createServer(app);

server.listen(PORT, () => {
  console.log("Server has started successfully");
  watchFile(LOG_FILE);
});
