const mongoose = require("mongoose");

/**
 * A saved project. `project` holds the same JSON as a .simuide.json file, so
 * the browser reads it with the same code. Documents saved by older versions
 * (components/connections/code fields) are still returned as they are and
 * migrated in the browser.
 */
const circuitSchema = new mongoose.Schema({
    ownerId: { type: String, index: true },
    shareId: { type: String, unique: true, sparse: true, index: true },
    isPublic: { type: Boolean, default: false },
    projectName: { type: String, required: true, maxlength: 200 },
    schemaVersion: { type: Number, default: 1 },
    project: { type: mongoose.Schema.Types.Mixed, required: true },
}, { timestamps: true });

module.exports = mongoose.model("Circuit", circuitSchema);
