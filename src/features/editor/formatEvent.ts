/** Kept apart from the editor, which is large and loads when first opened. */
export const FORMAT_CODE_EVENT = "simuide-format-code";

export interface FormatCodeRequest {
  report: (msg: string) => void;
}

/** Ask the open editor to format its file. False when no sketch file is open in it. */
export function requestFormat(report: FormatCodeRequest["report"]): boolean {
  return !window.dispatchEvent(new CustomEvent<FormatCodeRequest>(FORMAT_CODE_EVENT, { detail: { report }, cancelable: true }));
}
