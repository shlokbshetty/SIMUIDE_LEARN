const crypto = require("node:crypto");
const mongoose = require("mongoose");
const User = require("../models/User");
const Circuit = require("../models/Circuit");
const LearnProgress = require("../models/LearnProgress");

const isMongoReady = () => mongoose.connection && mongoose.connection.readyState === 1;

function newShareId() {
    return crypto.randomBytes(9).toString("base64url");
}

/**
 * Unified async storage layer: uses MongoDB/Mongoose when connected, otherwise
 * keeps an isolated in-memory store per app instance (useful for tests & local dev).
 */
function createStorageStore() {
    const users = new Map();
    const circuits = new Map();
    const progressByOwner = new Map();

    const sanitizeUser = (u) => (u ? {
        id: String(u._id || u.id),
        username: u.username,
        email: u.email,
        passwordHash: u.passwordHash,
    } : null);

    return {
        // ── Users ───────────────────────────────────────────────────────────
        async createUser({ username, email, passwordHash }) {
            const normEmail = email.toLowerCase();
            if (isMongoReady()) {
                const doc = await User.create({ username, email: normEmail, passwordHash });
                return sanitizeUser(doc.toObject());
            }
            for (const u of users.values()) {
                if (u.email === normEmail || u.username.toLowerCase() === username.toLowerCase()) {
                    const err = new Error("User already exists");
                    err.code = "DUPLICATE_USER";
                    throw err;
                }
            }
            const id = crypto.randomUUID();
            const record = { id, username, email: normEmail, passwordHash, createdAt: new Date().toISOString() };
            users.set(id, record);
            return sanitizeUser(record);
        },

        async findUserByIdentifier(identifier) {
            const needle = String(identifier || "").trim().toLowerCase();
            if (!needle) return null;
            if (isMongoReady()) {
                const doc = await User.findOne({
                    $or: [{ email: needle }, { username: identifier.trim() }],
                }).lean();
                return sanitizeUser(doc);
            }
            for (const u of users.values()) {
                if (u.email === needle || u.username.toLowerCase() === needle) {
                    return sanitizeUser(u);
                }
            }
            return null;
        },

        async findUserById(id) {
            if (isMongoReady()) {
                if (!mongoose.isValidObjectId(id)) return null;
                const doc = await User.findById(id).lean();
                return sanitizeUser(doc);
            }
            return sanitizeUser(users.get(String(id)));
        },

        // ── Circuits (owner-scoped) ─────────────────────────────────────────
        async saveCircuit({ ownerId, _id, projectName, project }) {
            const schemaVersion = project.version || 1;
            if (isMongoReady()) {
                if (_id && mongoose.isValidObjectId(_id)) {
                    const updated = await Circuit.findOneAndUpdate(
                        { _id, ownerId },
                        { projectName, schemaVersion, project },
                        { new: true, runValidators: true }
                    ).lean();
                    if (updated) return { ...updated, _id: String(updated._id) };
                    return null;
                }
                const created = await Circuit.create({ ownerId, projectName, schemaVersion, project });
                return { ...created.toObject(), _id: String(created._id) };
            }

            if (_id && circuits.has(String(_id))) {
                const existing = circuits.get(String(_id));
                if (existing.ownerId !== ownerId) return null;
                const updated = {
                    ...existing,
                    projectName,
                    schemaVersion,
                    project,
                    updatedAt: new Date().toISOString(),
                };
                circuits.set(String(_id), updated);
                return updated;
            }
            const id = crypto.randomUUID();
            const now = new Date().toISOString();
            const record = {
                _id: id,
                ownerId,
                projectName,
                schemaVersion,
                project,
                shareId: null,
                isPublic: false,
                createdAt: now,
                updatedAt: now,
            };
            circuits.set(id, record);
            return record;
        },

        async listCircuitsByOwner(ownerId) {
            if (isMongoReady()) {
                const docs = await Circuit.find({ ownerId }).sort({ updatedAt: -1 }).lean();
                return docs.map((c) => ({ ...c, _id: String(c._id) }));
            }
            return [...circuits.values()]
                .filter((c) => c.ownerId === ownerId)
                .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
        },

        async getCircuitByIdForOwner(id, ownerId) {
            if (isMongoReady()) {
                if (!mongoose.isValidObjectId(id)) return null;
                const doc = await Circuit.findOne({ _id: id, ownerId }).lean();
                return doc ? { ...doc, _id: String(doc._id) } : null;
            }
            const record = circuits.get(String(id));
            return record && record.ownerId === ownerId ? record : null;
        },

        async deleteCircuitForOwner(id, ownerId) {
            if (isMongoReady()) {
                if (!mongoose.isValidObjectId(id)) return false;
                const deleted = await Circuit.findOneAndDelete({ _id: id, ownerId });
                return Boolean(deleted);
            }
            const record = circuits.get(String(id));
            if (!record || record.ownerId !== ownerId) return false;
            circuits.delete(String(id));
            return true;
        },

        async enableShareForOwner(id, ownerId) {
            const shareId = newShareId();
            if (isMongoReady()) {
                if (!mongoose.isValidObjectId(id)) return null;
                const existing = await Circuit.findOne({ _id: id, ownerId }).lean();
                if (!existing) return null;
                const nextShareId = existing.shareId || shareId;
                const updated = await Circuit.findOneAndUpdate(
                    { _id: id, ownerId },
                    { shareId: nextShareId, isPublic: true },
                    { new: true }
                ).lean();
                return updated ? { ...updated, _id: String(updated._id) } : null;
            }
            const record = circuits.get(String(id));
            if (!record || record.ownerId !== ownerId) return null;
            record.shareId = record.shareId || shareId;
            record.isPublic = true;
            record.updatedAt = new Date().toISOString();
            return record;
        },

        async getCircuitByShareId(shareId) {
            if (!shareId) return null;
            if (isMongoReady()) {
                const doc = await Circuit.findOne({ shareId: String(shareId), isPublic: true }).lean();
                return doc ? { ...doc, _id: String(doc._id) } : null;
            }
            for (const c of circuits.values()) {
                if (c.isPublic && c.shareId === String(shareId)) return c;
            }
            return null;
        },

        // ── Learn Progress ──────────────────────────────────────────────────
        async getLearnProgress(ownerId) {
            if (isMongoReady()) {
                const doc = await LearnProgress.findOne({ ownerId }).lean();
                return doc
                    ? {
                        completedLabs: Array.isArray(doc.completedLabs) ? doc.completedLabs : [],
                        stepDoneByLesson: doc.stepDoneByLesson || {},
                        lastLessonId: doc.lastLessonId || "m1-l1-blink-external-led",
                        updatedAt: doc.updatedAt,
                    }
                    : { completedLabs: [], stepDoneByLesson: {}, lastLessonId: "m1-l1-blink-external-led", updatedAt: null };
            }
            return progressByOwner.get(ownerId) || {
                completedLabs: [],
                stepDoneByLesson: {},
                lastLessonId: "m1-l1-blink-external-led",
                updatedAt: null,
            };
        },

        async saveLearnProgress(ownerId, data) {
            const payload = {
                completedLabs: Array.isArray(data?.completedLabs)
                    ? [...new Set(data.completedLabs.map(String))]
                    : [],
                stepDoneByLesson: data?.stepDoneByLesson && typeof data.stepDoneByLesson === "object"
                    ? data.stepDoneByLesson
                    : {},
                lastLessonId: typeof data?.lastLessonId === "string" && data.lastLessonId.trim()
                    ? data.lastLessonId.trim()
                    : "m1-l1-blink-external-led",
            };
            if (isMongoReady()) {
                const doc = await LearnProgress.findOneAndUpdate(
                    { ownerId },
                    { ownerId, ...payload },
                    { upsert: true, new: true }
                ).lean();
                return { ...payload, updatedAt: doc.updatedAt };
            }
            const saved = { ...payload, updatedAt: new Date().toISOString() };
            progressByOwner.set(ownerId, saved);
            return saved;
        },
    };
}

module.exports = { createStorageStore };
