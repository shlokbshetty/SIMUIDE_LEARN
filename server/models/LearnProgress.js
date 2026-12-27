const mongoose = require("mongoose");

const learnProgressSchema = new mongoose.Schema({
    ownerId: { type: String, required: true, unique: true, index: true },
    completedLabs: { type: [String], default: [] },
    stepDoneByLesson: { type: mongoose.Schema.Types.Mixed, default: {} },
    lastLessonId: { type: String, default: "m1-l1-blink-external-led" },
}, { timestamps: true });

module.exports = mongoose.models.LearnProgress || mongoose.model("LearnProgress", learnProgressSchema);
