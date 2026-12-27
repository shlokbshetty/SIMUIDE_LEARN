import type { ProjectFile } from "../project/serialize";
import { authHeaders } from "./auth";

/** Circuit summary returned by the list endpoint */
export interface CircuitSummary {
    _id: string;
    projectName: string;
    componentCount: number;
    createdAt: string;
    updatedAt: string;
}

/**
 * A stored document: { projectName, project } for new saves, or the old
 * { components, connections, code } shape. Read it with fromJSON().
 */
export type CircuitDocument = Record<string, unknown> & { _id: string; projectName: string };

const BASE = "/api/circuits";

/** Thrown when the server runs without ENABLE_CLOUD_SAVE. */
export const CLOUD_SAVE_OFF = "Cloud save is turned off on this server.";

async function checked(res: Response, fallback: string): Promise<any> {
    if (res.status === 404) {
        const body = await res.json().catch(() => null);
        // A 404 for the collection itself means the route isn't mounted.
        if (!body || body.error === "API route not found") throw new Error(CLOUD_SAVE_OFF);
        throw new Error(body.error || fallback);
    }
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: fallback }));
        throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
}

/** Save a circuit to MongoDB. Returns the saved document ID. */
export async function saveCircuit(data: {
    _id?: string;
    projectName: string;
    project: ProjectFile;
}): Promise<{ success: boolean; id: string; shareId?: string | null }> {
    const res = await fetch(BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(data),
    });
    return checked(res, "Server error");
}

/** List all saved circuits (summary). */
export async function listCircuits(): Promise<{ success: boolean; circuits: CircuitSummary[] }> {
    const res = await fetch(BASE, { headers: authHeaders() });
    return checked(res, "Failed to load circuits");
}

/** Load a single circuit by ID. */
export async function loadCircuit(id: string): Promise<{ success: boolean; circuit: CircuitDocument }> {
    const res = await fetch(`${BASE}/${id}`, { headers: authHeaders() });
    return checked(res, "Not found");
}

/** Enable a public read-only share link for an owned circuit. */
export async function shareCircuit(id: string): Promise<{ success: boolean; shareId: string; path: string }> {
    const res = await fetch(`${BASE}/${id}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
    });
    return checked(res, "Share failed");
}

/** Load a publicly shared circuit without requiring authentication. */
export async function loadSharedCircuit(shareId: string): Promise<{ success: boolean; circuit: CircuitDocument }> {
    const res = await fetch(`${BASE}/share/${encodeURIComponent(shareId)}`);
    return checked(res, "Shared circuit not found");
}

/** Delete a circuit by ID. */
export async function deleteCircuit(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${BASE}/${id}`, { method: "DELETE", headers: authHeaders() });
    return checked(res, "Delete failed");
}
