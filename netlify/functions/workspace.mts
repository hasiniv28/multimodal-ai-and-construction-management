import { getStore } from "@netlify/blobs";
import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/netlify-db";
import { documents, observations, projects, tasks } from "../../db/schema.js";
import { documentTypes, fileError } from "../../lib/media.js";

export const config = { path: "/api/workspace" };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const error = (message: string, status = 400) => Response.json({ error: message }, { status });
const clean = (value: unknown, max = 120) => typeof value === "string" ? value.trim().slice(0, max) : "";
const productionStoreName = "constructiq-documents";
const isProduction = () => globalThis.Netlify?.context?.deploy?.context === "production";
const blobStore = (production = isProduction()) => getStore({
  name: production ? productionStoreName : "constructiq-preview-documents",
  consistency: "strong",
});

async function hasExpectedSignature(file: File) {
  const bytes = Buffer.from(await file.slice(0, 12).arrayBuffer());
  switch (file.type) {
    case "application/pdf": return bytes.toString("ascii", 0, 5) === "%PDF-";
    case "image/png": return bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"));
    case "image/jpeg": return bytes.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"));
    case "image/webp": return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
    default: return false;
  }
}

export default async function handler(request: Request) {
  const db = drizzle();
  const url = new URL(request.url);
  const documentId = url.searchParams.get("document");
  if (documentId !== null && !uuid.test(documentId)) return error("Invalid document ID.");

  try {
    if (request.method === "GET" && documentId) {
      const [row] = await db.select().from(documents).where(eq(documents.id, documentId));
      if (!row) return error("Document not found.", 404);
      let data = await blobStore().get(row.id, { type: "stream" });
      if (!data && !isProduction()) {
        data = await blobStore(true).get(row.id, { type: "stream" });
      }
      if (!data) return error("Document file not found.", 404);
      return new Response(data, {
        headers: {
          "Content-Type": row.mime,
          "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(row.name).replace(/['()*]/g, (c) => "%" + c.charCodeAt(0).toString(16))}`,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, no-store",
        },
      });
    }

    if (request.method === "GET") {
      const [projectRows, taskRows, safetyRows, documentRows] = await Promise.all([
        db.select().from(projects).orderBy(projects.name),
        db.select().from(tasks).orderBy(tasks.done, tasks.title),
        db.select().from(observations).orderBy(observations.done, observations.title),
        db.select().from(documents).orderBy(desc(documents.createdAt)),
      ]);
      return Response.json({ projects: projectRows, tasks: taskRows, observations: safetyRows, documents: documentRows }, {
        headers: { "Cache-Control": "no-store" },
      });
    }

    if (request.method !== "POST") return error("Method not allowed.", 405);
    if (request.headers.get("content-type")?.startsWith("multipart/form-data")) {
      const file = (await request.formData()).get("file");
      if (!(file instanceof File)) return error("Select a document to upload.");
      const problem = fileError(file, documentTypes);
      if (problem) return error(problem);
      if (!(await hasExpectedSignature(file))) return error("The file does not match its reported format.");
      const id = crypto.randomUUID();
      const store = blobStore();
      await store.set(id, file);
      try {
        await db.insert(documents).values({ id, name: clean(file.name, 240) || "Document", mime: file.type, size: file.size });
      } catch (cause) {
        await store.delete(id).catch(() => {});
        throw cause;
      }
      return Response.json({ id }, { status: 201 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return error("Invalid workspace request.");
    const { kind, id, title, name, phase, progress, done } = body;
    if (kind === "project") {
      if (id) {
        if (!uuid.test(id) || !Number.isInteger(progress) || progress < 0 || progress > 100) return error("Enter progress between 0 and 100.");
        const rows = await db.update(projects).set({ progress }).where(eq(projects.id, id)).returning();
        if (!rows.length) return error("Project not found.", 404);
      } else {
        if (!clean(name) || !clean(phase)) return error("Enter a project name and phase.");
        await db.insert(projects).values({ name: clean(name), phase: clean(phase) });
      }
    } else if (kind === "task" || kind === "observation") {
      const table = kind === "task" ? tasks : observations;
      if (id) {
        if (!uuid.test(id) || typeof done !== "boolean") return error("Invalid status.");
        const rows = await db.update(table).set({ done }).where(eq(table.id, id)).returning();
        if (!rows.length) return error("Item not found.", 404);
      } else {
        if (!clean(title, 2000)) return error("Enter a description.");
        await db.insert(table).values({ title: clean(title, 2000) });
      }
    } else if (kind === "delete-document") {
      if (!uuid.test(id)) return error("Invalid document ID.");
      const [row] = await db.select({ id: documents.id }).from(documents).where(eq(documents.id, id));
      if (!row) return Response.json({ saved: true });
      // Keep the record available for retry if object deletion fails.
      await blobStore().delete(id);
      await db.delete(documents).where(eq(documents.id, id));
    } else {
      return error("Unknown workspace action.");
    }
    return Response.json({ saved: true });
  } catch {
    return error("The workspace could not complete this request. Please try again.", 503);
  }
}
