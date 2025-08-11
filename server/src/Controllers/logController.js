const path = require("path");
const { LOG_FILE } = require("../config/path");
const { readLastNLines, watchFile } = require("../utility/log");
const state = require("../utility/state");
const HomePage = (req, res) => {
  res.send("Home Page");
};

const LogPage = (req, res) => {
  res.sendFile(path.join(__dirname, "../../../client/log.html"));
};

const sseHandler = async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  const lastLines = await readLastNLines(LOG_FILE, 10, 100);

  res.write(`data: ${JSON.stringify(lastLines)}\n\n`); // Ensure this format of SSE and use JSON stringify

  state.clients.push(res);

  req.on("close", () => {
    const index = state.clients.indexOf(res);
    if (index !== -1) state.clients.splice(index, 1);
  });
};

module.exports = {
  HomePage,
  LogPage,
  sseHandler,
};
