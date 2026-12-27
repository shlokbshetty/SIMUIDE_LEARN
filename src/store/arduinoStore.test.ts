import { beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "../api/arduino";
import { useArduinoStore } from "./arduinoStore";

vi.mock("../api/arduino", async (original) => ({
    ...(await original<typeof import("../api/arduino")>()),
    ensureArduinoServerReachable: vi.fn(async () => ({ hardware: true })),
    fetchPorts: vi.fn(async () => ({ success: true, ports: [] })),
    compileSketch: vi.fn(),
    uploadSketch: vi.fn(),
}));

const textsOf = (type: string) =>
    useArduinoStore.getState().outputLog.filter((l) => l.type === type).map((l) => l.text);

const GCC = [
    "/tmp/s/s.ino: In function 'void setup()':",
    "/tmp/s/s.ino:2:7: warning: unused variable 'x' [-Wunused-variable]",
    "/tmp/s/s.ino:3:3: error: 'foo' was not declared in this scope",
    "   foo();",
    "   ^~~",
    "Error during build: exit status 1",
].join("\r\n");

describe("serial ports", () => {
    it("asks for ports only where a board can be plugged in", async () => {
        vi.mocked(api.ensureArduinoServerReachable).mockResolvedValueOnce({ hardware: false });
        await useArduinoStore.getState().refreshPorts();
        expect(api.fetchPorts).not.toHaveBeenCalled();
        expect(useArduinoStore.getState().portsLoading).toBe(false);
        await useArduinoStore.getState().refreshPorts();
        expect(api.fetchPorts).toHaveBeenCalledOnce();
    });
});

describe("build log", () => {
    beforeEach(() => useArduinoStore.setState({ outputLog: [], selectedPort: "COM3" }));

    it("reports compiler errors and warnings, not the surrounding excerpts", async () => {
        vi.mocked(api.compileSketch).mockResolvedValue({ success: false, output: "", error: GCC });
        expect(await useArduinoStore.getState().compile([])).toBe(false);
        expect(textsOf("error")).toEqual(["/tmp/s/s.ino:3:3: error: 'foo' was not declared in this scope"]);
        expect(textsOf("warning")).toHaveLength(1);
        expect(textsOf("stderr")).toContain("   foo();");
        expect(textsOf("stderr")).toContain("✗ Compilation failed.");
    });

    it("locates errors in the sketch, and clears them on the next successful build", async () => {
        const files = [{ name: "s.ino", content: "void setup() {\n  int x;\n  foo();\n}" }];
        const { compile, upload } = useArduinoStore.getState();
        const located = () => useArduinoStore.getState().diagnostics.map((d) => [d.severity, d.line]);
        vi.mocked(api.compileSketch).mockResolvedValue({ success: false, output: "", error: GCC });
        await compile(files);
        expect(located()).toEqual([["warning", 2], ["error", 3]]);
        vi.mocked(api.compileSketch).mockResolvedValue({ success: true, output: "", hex: ":00" });
        await compile(files);
        expect(located()).toEqual([]);
        vi.mocked(api.uploadSketch).mockResolvedValue({ success: false, output: "", error: GCC });
        await upload(files);
        expect(located()).toHaveLength(2);
    });

    it("reports a failure whose format is not recognised", async () => {
        const error = 'avrdude: ser_open(): can\'t open device "COM3"';
        vi.mocked(api.uploadSketch).mockResolvedValue({ success: false, output: "", error });
        await useArduinoStore.getState().upload([]);
        expect(textsOf("error")).toEqual([error]);
    });

    it("reports a failure that came with no message", async () => {
        vi.mocked(api.compileSketch).mockResolvedValue({ success: false, output: "" });
        await useArduinoStore.getState().compile([]);
        expect(textsOf("error")).toEqual(["✗ Compilation failed."]);
    });

    it("does not report progress written to stderr by a successful upload", async () => {
        vi.mocked(api.uploadSketch).mockResolvedValue({ success: true, output: "", error: "avrdude: 924 bytes of flash verified" });
        await useArduinoStore.getState().upload([]);
        expect(textsOf("error")).toEqual([]);
        expect(textsOf("stderr")).toEqual([]);
        expect(textsOf("stdout")).toHaveLength(1);
    });

    it("reports server errors and a missing port", async () => {
        vi.mocked(api.compileSketch).mockRejectedValue(new Error("offline"));
        await useArduinoStore.getState().compile([]);
        useArduinoStore.setState({ selectedPort: "" });
        await useArduinoStore.getState().upload([]);
        expect(textsOf("error")).toEqual([
            "✗ Server error: offline",
            "✗ No port selected. Please select a port and try again.",
        ]);
    });
});
