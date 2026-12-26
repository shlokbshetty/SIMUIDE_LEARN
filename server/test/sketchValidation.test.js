const test = require("node:test");
const assert = require("node:assert/strict");
const os = require("os");
const path = require("path");
const { validateSketch, safeJoin, SketchValidationError } = require("../services/sketchValidation");

const UNO = "arduino:avr:uno";
const ino = (name = "Blink.ino", content = "void setup(){}\nvoid loop(){}") => ({ name, content });

test("accepts a sketch with a header", () => {
    const files = validateSketch([ino(), { name: "util.h", content: "#pragma once" }], UNO);
    assert.equal(files.length, 2);
});

for (const bad of ["../x.ino", "a/b.ino", "C:\\x.ino", "..\\x.ino", ".ino", "x.exe", "x..ino", "-x.ino", ""]) {
    test(`rejects file name ${JSON.stringify(bad)}`, () => {
        assert.throws(() => validateSketch([ino(bad)], UNO), SketchValidationError);
    });
}

test("rejects two .ino files", () => {
    assert.throws(() => validateSketch([ino("a.ino"), ino("b.ino")], UNO), /exactly one \.ino/);
});

test("rejects a sketch with no .ino file", () => {
    assert.throws(() => validateSketch([{ name: "a.h", content: "" }], UNO), /exactly one \.ino/);
});

test("rejects duplicate names regardless of case", () => {
    assert.throws(() => validateSketch([ino("a.ino"), { name: "x.h", content: "" }, { name: "X.h", content: "" }], UNO), /Duplicate/);
});

test("rejects an oversize file", () => {
    assert.throws(() => validateSketch([ino("a.ino", "x".repeat(257 * 1024))], UNO), /larger than/);
});

test("rejects too many files", () => {
    const files = [ino()];
    for (let i = 0; i < 20; i++) files.push({ name: `f${i}.h`, content: "" });
    assert.throws(() => validateSketch(files, UNO), /At most 20/);
});

test("rejects a board that isn't installed", () => {
    assert.throws(() => validateSketch([ino()], "esp32:esp32:esp32"), /Unsupported board/);
    assert.throws(() => validateSketch([ino()], "--config-file x"), /Unsupported board/);
});

test("safeJoin keeps files inside the folder", () => {
    const dir = path.join(os.tmpdir(), "sketch");
    assert.equal(safeJoin(dir, "a.ino"), path.join(dir, "a.ino"));
    assert.throws(() => safeJoin(dir, "../a.ino"), SketchValidationError);
    assert.throws(() => safeJoin(dir, "sub/a.ino"), SketchValidationError);
});
