import { describe, expect, it } from "vitest";
import { parseDiagnostics } from "./diagnostics";

// Messages below are what arduino-cli 1.6.1 (avr-gcc 7.3) printed for these sketches.
const TEMP = "C:\\Users\\me\\AppData\\Local\\Temp\\simuide-sketch-dM6t5b";
const file = (name: string, ...lines: string[]) => ({ name, content: lines.join("\n") });
/** The text each diagnostic underlines. */
const underlined = (output: string, files: { name: string; content: string }[]) =>
    parseDiagnostics(output, files).map((d) => `${d.file}:${d.line} ${d.source.slice(d.startColumn - 1, d.endColumn - 1)}`);

describe("parseDiagnostics", () => {
    it("finds the exact columns after tabs, accents and emoji, in every file", () => {
        const files = [
            file("Cols.ino", "void setup() {", "\tfooTab();", "  /* é° */ fooUtf();", '  Serial.println("😀"); fooEmoji();', "}", "void loop() {}"),
            file("util.cpp", "int f() { return missing; }"),
        ];
        const output = [
            `${TEMP}\\Cols\\util.cpp: In function 'int f()':`,
            `${TEMP}\\Cols\\util.cpp:1:18: error: 'missing' was not declared in this scope`,
            " int f() { return missing; }",
            "                  ^~~~~~~",
            `${TEMP}\\Cols\\Cols.ino:2:2: error: 'fooTab' was not declared in this scope`,
            "  fooTab();",
            "  ^~~~~~",
            `${TEMP}\\Cols\\Cols.ino:2:2: note: suggested alternative: 'float'`,
            "  fooTab();",
            "  ^~~~~~",
            "  float",
            `${TEMP}\\Cols\\Cols.ino:3:14: error: 'fooUtf' was not declared in this scope`,
            "   /* é° */ fooUtf();",
            "              ^~~~~~",
            `${TEMP}\\Cols\\Cols.ino:4:27: error: 'fooEmoji' was not declared in this scope`,
            '   Serial.println("😀"); fooEmoji();',
            "                           ^~~~~~~~",
            "Error during build: exit status 1",
        ].join("\r\n");
        expect(underlined(output, files)).toEqual(["util.cpp:1 missing", "Cols.ino:2 fooTab", "Cols.ino:3 fooUtf", "Cols.ino:4 fooEmoji"]);
        const [, tab] = parseDiagnostics(output, files);
        expect(tab).toMatchObject({ severity: "error", startColumn: 2, endColumn: 8 });
        expect(tab.message.split("\n").slice(0, 2)).toEqual(["'fooTab' was not declared in this scope", "suggested alternative: 'float'"]);
        expect(tab.message).toContain("Check the spelling");
    });

    it("explains that a missing ; belongs to the line above", () => {
        const files = [file("Bad.ino", "void setup() {", "  Serial.begin(9600)", "  digitalWrite(13, HIGH);", "}")];
        const output = "/tmp/simuide-sketch-a/Bad/Bad.ino:3:3: error: expected ';' before 'digitalWrite'\n   digitalWrite(13, HIGH);\n   ^~~~~~~~~~~~";
        expect(underlined(output, files)).toEqual(["Bad.ino:3 digitalWrite"]);
        expect(parseDiagnostics(output, files)[0].message).toContain("end of the line above");
    });

    it("underlines the whole line for linker errors, which have no column", () => {
        const files = [file("Link.ino", "void helper();", "void setup() {", "  helper();", "}")];
        const output = [
            "C:\\Temp\\ccmkYB0E.ltrans0.ltrans.o: In function `setup':",
            `${TEMP}\\Link/Link.ino:3: undefined reference to \`helper()'`,
            "collect2.exe: error: ld returned 1 exit status",
        ].join("\n");
        expect(underlined(output, files)).toEqual(["Link.ino:3 helper();"]);
    });

    it("handles a missing library and a missing brace", () => {
        const inc = [file("Inc.ino", "#include <NoSuchLib.h>", "void setup() {}")];
        const incOut = "/tmp/x/Inc/Inc.ino:1:10: fatal error: NoSuchLib.h: No such file or directory\n #include <NoSuchLib.h>\n          ^~~~~~~~~~~~~\ncompilation terminated.";
        expect(underlined(incOut, inc)).toEqual(["Inc.ino:1 <NoSuchLib.h>"]);

        const brace = [file("Brace.ino", "void loop() {", "  if (true) {", "}", "")];
        const braceOut = "/tmp/x/Brace/Brace.ino:3:1: error: expected '}' at end of input\n }\n ^";
        expect(underlined(braceOut, brace)).toEqual(["Brace.ino:3 }"]);
    });

    it("ignores errors outside the sketch, and the notes that follow them", () => {
        const files = [file("Mine.ino", "#include <DHT.h>", "x"), file("DHT.h", "int a;", "int b;")];
        const output = [
            "In file included from /tmp/x/Mine/Mine.ino:1:0:",
            "/home/me/Arduino/libraries/DHT/DHT.h:2:1: error: broken library",
            "/tmp/x/Mine/Mine.ino:1:1: note: in expansion of macro 'X'",
        ].join("\n");
        expect(parseDiagnostics(output, files)).toEqual([]);
    });

    it("reports a header once, keeps warnings apart, and says where notes point", () => {
        const files = [file("Mine.ino", "int x;", "int x;"), file("motor.h", "int g() { return nope; }")];
        const header = "/tmp/x/Mine/motor.h:1:18: error: 'nope' was not declared in this scope";
        const output = [
            header, header,
            "/tmp/x/Mine/Mine.ino:2:5: error: redefinition of 'int x'",
            "/tmp/x/Mine/Mine.ino:1:5: note: 'int x' previously declared here",
            "/tmp/x/Mine/Mine.ino:1:5: warning: unused variable 'x' [-Wunused-variable]",
        ].join("\n");
        const found = parseDiagnostics(output, files);
        expect(found.map((d) => d.severity)).toEqual(["error", "error", "warning"]);
        expect(found[1].message).toBe("redefinition of 'int x'\n'int x' previously declared here (line 1)");
    });

    it("stays inside the file when the position is past the end", () => {
        const files = [file("Mine.ino", "int x")];
        expect(underlined("Mine.ino:9:40: error: expected ';' at end of input", files)).toEqual(["Mine.ino:1 x"]);
    });

    it("finds nothing in other failures", () => {
        expect(parseDiagnostics("avrdude: ser_open(): can't open device", [file("Mine.ino", "")])).toEqual([]);
    });
});
