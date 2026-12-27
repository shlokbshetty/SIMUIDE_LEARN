/** Turns the compiler's text output into positions in the sketch files. */

export interface SketchDiagnostic {
    /** Name of the project file. */
    file: string;
    severity: "error" | "warning";
    /** 1-based, like the columns. */
    line: number;
    startColumn: number;
    /** Exclusive. */
    endColumn: number;
    /** What the compiler said, with its notes and a hint on lines of their own. */
    message: string;
    /** The line as it was built, to tell whether it has been edited since. */
    source: string;
}

interface BuiltFile { name: string; content: string }

// path/name.ext:line[:column]: [severity:] text. Linker errors have no column or severity.
const LOCATION = /^(.*?[\\/])?([^\\/:]+\.(?:ino|h|hpp|c|cpp)):(\d+)(?::(\d+))?:\s*(?:(fatal error|error|warning|note):\s*)?(.*)$/;
const LINKER_ERROR = /^(?:undefined reference to|multiple definition of)/;
const CARET = /^[\s~]*(\^~*)\s*$/;

/** Hints for the errors beginners meet most. */
function hintFor(message: string, startsLine: boolean): string | null {
    if (/^expected (?:'[,;]'(?: or '[,;]')*|initializer) before/.test(message)) {
        return startsLine ? "A ; is probably missing at the end of the line above." : "A ; or , is probably missing just before this.";
    }
    if (/^expected '\}' at end of input/.test(message)) return "A { somewhere above has no matching }.";
    if (/^expected declaration before '\}'/.test(message)) return "There is probably one } too many above.";
    if (/was not declared in this scope/.test(message)) {
        return "Check the spelling and capital letters, and that it is declared above this line.";
    }
    if (/No such file or directory/.test(message)) return "The library is not installed, or its name is misspelled.";
    if (/^undefined reference to/.test(message)) return "This is declared, but its code is missing.";
    return null;
}

/** The compiler counts UTF-8 bytes; the editor counts UTF-16 units. */
function columnOfByte(line: string, byteColumn: number): number {
    let bytes = 1;
    let column = 1;
    for (const char of line) {
        if (bytes >= byteColumn) break;
        const code = char.codePointAt(0)!;
        bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
        column += char.length;
    }
    return column;
}

function columnsOf(source: string, byteColumn: number | null, caret: string | undefined): [number, number] {
    const first = source.length - source.trimStart().length + 1;
    const last = source.trimEnd().length + 1;
    if (byteColumn === null) return [first, Math.max(first, last)];
    const start = columnOfByte(source, Math.max(1, byteColumn));
    // Past the end of the line there is nothing to underline, so mark the last character.
    if (start > source.length) return [Math.max(1, source.length), source.length + 1];
    if (caret && caret.length > 1) return [start, columnOfByte(source, byteColumn + caret.length)];
    const word = /^\w+/.exec(source.slice(start - 1));
    return [start, start + (word ? word[0].length : 1)];
}

/**
 * Errors and warnings located in the given files. Those inside libraries or the
 * Arduino core are left out: the Output panel still shows them.
 */
export function parseDiagnostics(output: string, files: BuiltFile[]): SketchDiagnostic[] {
    const sources = new Map(files.map((f) => [f.name, f.content.split(/\r\n|\r|\n/)]));
    const sketch = files.find((f) => f.name.endsWith(".ino"))?.name.slice(0, -".ino".length);
    // The server builds in <temp>/<sketch>/, and the CLI may copy files to <build>/sketch/.
    const inSketch = (dir: string | undefined) => {
        const parent = dir?.split(/[\\/]/).slice(-2)[0];
        return parent === undefined || parent === sketch || parent === "sketch";
    };

    const found: (SketchDiagnostic & { hint: string | null })[] = [];
    let current: (typeof found)[number] | null = null;
    const lines = output.split(/\r?\n/);
    lines.forEach((text, i) => {
        const match = LOCATION.exec(text);
        if (!match) return;
        const [, dir, file, lineText, columnText, kind, message] = match;
        if (!kind && !LINKER_ERROR.test(message)) return;
        const source = inSketch(dir) ? sources.get(file) : undefined;

        if (kind === "note") {
            if (!current || !source) return;
            const where = file !== current.file ? ` (${file} line ${lineText})` : Number(lineText) !== current.line ? ` (line ${lineText})` : "";
            const note = `${message}${where}`;
            if (!current.message.includes(note)) current.message += `\n${note}`;
            return;
        }
        current = null;
        if (!source) return;

        const line = Math.min(Math.max(1, Number(lineText)), source.length);
        const lineSource = source[line - 1];
        const caret = CARET.exec(lines[i + 2] ?? "")?.[1];
        const [startColumn, endColumn] = columnsOf(lineSource, columnText ? Number(columnText) : null, caret);
        const same = found.some((d) => d.file === file && d.line === line && d.startColumn === startColumn && d.message.split("\n")[0] === message);
        if (same) return; // a header is reported once for each file that includes it
        current = {
            file, line, startColumn, endColumn, message, source: lineSource,
            severity: kind === "warning" ? "warning" : "error",
            hint: hintFor(message, lineSource.slice(0, startColumn - 1).trim() === ""),
        };
        found.push(current);
    });
    return found.map(({ hint, ...d }) => (hint ? { ...d, message: `${d.message}\n${hint}` } : d));
}
