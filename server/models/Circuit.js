const mongoose = require("mongoose");

/**
 * A saved project. `project` holds the same JSON as a .simuide.json file, so
 * the browser reads it with the same code. Documents saved by older versions
 * (components/connections/code fields) are still returned as they are and
 * migrated in the browser.
 */
const circuitSchema = new mongoose.Schema({
    ownerId: { type: String, required: true, index: true },
    projectName: { type: String, required: true, maxlength: 200 },
    schemaVersion: { type: Number, default: 1 },
    project: { type: mongoose.Schema.Types.Mixed, required: true },
    shareId: { type: String, default: null, index: true },
    isPublic: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.models.Circuit || mongoose.model("Circuit", circuitSchema);
