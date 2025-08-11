const fsp = require("fs/promises");
const fs = require("fs");
const state = require("./state");

const readLastNLines = async (path, noOfLines, chunkSize) => {
  let fileHandler;
  try {
    console.log(path);
    fileHandler = await fsp.open(path);
    const fileDetails = await fileHandler.stat();
    const fileSize = fileDetails.size;

    let data = "";
    let lines = [];
    let position = fileSize;

    while (lines.length <= 10 && position > 0) {
      // Think why we need <= not <
      const readSize = Math.min(chunkSize, position); // Make sure to get the read size properly
      position -= readSize;
      const buffer = Buffer.alloc(readSize);
      const fileData = await fileHandler.read(buffer, 0, readSize, position);
      data = fileData.buffer.toString() + data; // Prepend the data as we are reading in reverse direction

      lines = data.split(/\r\n/);
      lines = lines.filter((line) => line != "");
    }

    return lines.splice(-noOfLines);
  } catch (err) {
    console.error(`Error reading last ${noOfLines} lines:`, err);
    return [];
  } finally {
    if (fileHandler) {
      await fileHandler.close(); // Make sure to close the handler
    }
  }
};

const watchFile = async (filePath) => {
  const watcher = fsp.watch(filePath);
  const fileHandler = await fsp.open(filePath);
  const fileDetails = await fileHandler.stat();
  let fileSize = fileDetails.size;

  for await (const event of watcher) {
    if (event.eventType !== "change") continue; // Ignore rename events

    const newFileDetails = await fileHandler.stat();
    const newFileSize = newFileDetails.size;

    if (fileSize < newFileSize) {
      const readSize = newFileSize - fileSize;
      const buffer = Buffer.alloc(readSize);

      const { bytesRead } = await fileHandler.read(
        buffer,
        0,
        readSize,
        fileSize
      );

      const data = buffer.toString("utf8", 0, bytesRead);
      const lines = data.split(/\r\n/).filter((line) => line != "");
      console.log("New data:", data);
      broadcast(lines); // send to all clients
      fileSize = newFileSize;
    }
  }

  await fileHandler.close();
};

const broadcast = (data) => {
  for (const res of state.clients) {
    console.log("send this data to client " + data);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  }
};

module.exports = {
  readLastNLines,
  watchFile,
};
