const path = require("path");
// Load environment variables from project root, then fall back to server/.env.
require("dotenv").config({ path: path.join(__dirname, "../.env") });
require("dotenv").config({ path: path.join(__dirname, ".env") });
const connectDB = require("./config/db");
const { createApp } = require("./app");

// "--port N" wins over PORT, so dev tools that set PORT for Vite don't move the API.
const portArg = process.argv.indexOf("--port");
const PORT = (portArg > 0 && process.argv[portArg + 1]) || process.env.PORT || 3000;

async function start() {
    if (process.env.ENABLE_CLOUD_SAVE === "true") {
        await connectDB();
    }
    createApp().listen(PORT, () => {
        console.log(`SimuIDE server running on http://localhost:${PORT}`);
    });
}

start();
