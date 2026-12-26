export interface SerialEntry {
    id: number;
    time: number;
    type: "output" | "sent";
    text: string;
}

const MAX_ENTRIES = 1000;
const MAX_ENTRY_CHARS = 1000;

let entryIdCounter = 0;

/** Add received text, one entry per line. Text may arrive split anywhere. */
export function appendOutput(log: SerialEntry[], text: string, time = Date.now()): SerialEntry[] {
    const next = [...log];
    for (const piece of text.match(/[^\n]*\n|[^\n]+/g) ?? []) {
        const last = next[next.length - 1];
        if (last?.type === "output" && !last.text.endsWith("\n") && last.text.length < MAX_ENTRY_CHARS) {
            next[next.length - 1] = { ...last, text: last.text + piece };
        } else {
            next.push({ id: ++entryIdCounter, time, type: "output", text: piece });
        }
    }
    return next.slice(-MAX_ENTRIES);
}

export function appendSent(log: SerialEntry[], text: string, time = Date.now()): SerialEntry[] {
    return [...log, { id: ++entryIdCounter, time, type: "sent" as const, text }].slice(-MAX_ENTRIES);
}
