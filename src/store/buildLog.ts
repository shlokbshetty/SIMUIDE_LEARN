import type { OutputLine } from "../types/arduino";

export interface LogEntry {
    text: string;
    type: OutputLine["type"];
}

const ERROR = /\berror:|undefined reference to|multiple definition of/i;
const WARNING = /\bwarning:/i;

/**
 * Sort a tool's stderr into errors, warnings and plain text.
 *
 * stderr is not only errors: the compiler adds source excerpts and notes, and
 * avrdude writes its progress there even when the upload works.
 */
export function classifyStderr(text: string, succeeded: boolean): LogEntry[] {
    const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
    const entries = lines.map((line): LogEntry => {
        if (WARNING.test(line)) return { text: line, type: "warning" };
        if (succeeded) return { text: line, type: "stdout" };
        return { text: line, type: ERROR.test(line) ? "error" : "stderr" };
    });

    // A failure in an unknown format (missing CLI, timeout, avrdude) must still be reported.
    if (!succeeded && !entries.some((e) => e.type === "error")) {
        return entries.map((e) => (e.type === "stderr" ? { ...e, type: "error" } : e));
    }
    return entries;
}
