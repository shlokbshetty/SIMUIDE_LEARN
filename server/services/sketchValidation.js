const path = require("path");

/** Boards the server's arduino-cli has cores for (arduino:avr only). */
const ALLOWED_FQBNS = new Set([
    "arduino:avr:uno",
    "arduino:avr:nano",
    "arduino:avr:mega",
    "arduino:avr:leonardo",
]);

const FILE_NAME_RE = /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}\.(ino|h|hpp|c|cpp)$/;
const MAX_FILES = 20;
const MAX_FILE_BYTES = 256 * 1024;
const MAX_TOTAL_BYTES = 1024 * 1024;

class SketchValidationError extends Error {}

/**
 * Validate a sketch request body's files and board.
 * Returns the normalized file list; throws SketchValidationError otherwise.
 * @param {unknown} files
 * @param {unknown} fqbn
 * @returns {{ name: string, content: string }[]}
 */
function validateSketch(files, fqbn) {
    if (typeof fqbn !== "string" || !ALLOWED_FQBNS.has(fqbn)) {
        throw new SketchValidationError(
            `Unsupported board "${String(fqbn)}". Allowed: ${[...ALLOWED_FQBNS].join(", ")}`
        );
    }
    if (!Array.isArray(files) || files.length === 0) {
        throw new SketchValidationError("files must be a non-empty array");
    }
    if (files.length > MAX_FILES) {
        throw new SketchValidationError(`At most ${MAX_FILES} files are allowed`);
    }

    const seen = new Set();
    let total = 0;
    let inoCount = 0;
    const out = [];
    for (const file of files) {
        if (!file || typeof file !== "object") {
            throw new SketchValidationError("Each file must be an object with name and content");
        }
        const { name, content } = file;
        if (typeof name !== "string" || !FILE_NAME_RE.test(name) || name.includes("..")) {
            throw new SketchValidationError(`Invalid file name "${String(name).slice(0, 80)}"`);
        }
        if (typeof content !== "string") {
            throw new SketchValidationError(`File "${name}" has no text content`);
        }
        const lower = name.toLowerCase();
        if (seen.has(lower)) {
            throw new SketchValidationError(`Duplicate file name "${name}"`);
        }
        seen.add(lower);
        const bytes = Buffer.byteLength(content, "utf-8");
        if (bytes > MAX_FILE_BYTES) {
            throw new SketchValidationError(`File "${name}" is larger than ${MAX_FILE_BYTES / 1024} KB`);
        }
        total += bytes;
        if (name.endsWith(".ino")) inoCount++;
        out.push({ name, content });
    }
    if (total > MAX_TOTAL_BYTES) {
        throw new SketchValidationError(`Sketch is larger than ${MAX_TOTAL_BYTES / 1024} KB in total`);
    }
    if (inoCount !== 1) {
        throw new SketchValidationError(`A sketch needs exactly one .ino file (found ${inoCount})`);
    }
    return out;
}

/** Resolve a file inside dir, refusing anything that escapes it. */
function safeJoin(dir, name) {
    const root = path.resolve(dir);
    const target = path.resolve(root, name);
    if (path.dirname(target) !== root) {
        throw new SketchValidationError(`Invalid file name "${name}"`);
    }
    return target;
}

module.exports = { validateSketch, safeJoin, SketchValidationError, ALLOWED_FQBNS };
