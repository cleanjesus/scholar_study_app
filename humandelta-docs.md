API Reference
Turn any docs site into searchable context for assistants, support tooling, and internal workflows. Crawl pages, extract content, chunk + embed, then run vector search over those chunks (and over org-uploaded documents when you include that source). Use POST /v1/fs to explore the same KB as a virtual filesystem (read paths, run constrained shell commands, optionally write org-wide memory under /agent/ when your key has fs:write).
The API is async for indexing and synchronous for search: create once, poll until ready, then query as often as you need. The signed-in Explorer app uses POST /v1/me/search with a user JWT (see repo README); this reference covers the public HD API key routes under /v1/*.
Flow
POST to create and start a crawl. You get index_id immediately. Poll GET until status is completed.
Lifecycle: queued → running → completed (or failed / cancelled).
Base & auth
https://api.humandelta.ai — Authorization: Bearer hd_live_.... Keys are org-scoped (no org slug in the URL). Optional scopes on POST /v1/api-keys restrict capabilities (e.g. fs:read, fs:write); omit for full access.
Index
POST /v1/indexes
Poll
GET /v1/indexes/{id}
Search
POST /v1/search
KB filesystem
POST /v1/fs · GET /v1/fs

For agents
Drop-in reference for AI agents. Copy into a system prompt, .skills file, or tool description.
REFERENCE
curl
Python
TypeScript
typescript

// npm install humandelta
import { HumanDelta } from "humandelta";

const hd = new HumanDelta({ apiKey: "hd_live_..." });
// optional: { apiKey, baseUrl } — baseUrl defaults to https://api.humandelta.ai

// ── Index a website ─────────────────────────────────────
const job = await hd.indexes.create("https://docs.example.com", {
  name: "Help Center",   // optional label
  maxPages: 100,         // optional; default 100, max 500
});
// job.id, job.status, job.name, job.source_type

// Poll until done — throws if status==="failed", times out after 10 min
await job.wait();
// job.wait(intervalMs?, timeoutMs?)  — defaults: 3000ms, 600000ms

// Refresh status manually
await job.refresh();
console.log(job.status); // "queued"|"running"|"completed"|"failed"|"cancelled"

// Cancel a running job
await job.cancel();

// ── List & fetch indexes ────────────────────────────────
const jobs = await hd.indexes.list({ limit: 20, offset: 0 }); // returns IndexJob[]
const existing = await hd.indexes.get("idx_abc123");           // returns IndexJob

// ── Search ──────────────────────────────────────────────
const results = await hd.search("How do I reset my password?", 5);
// hd.search(query, topK?)  — topK default 10, max 20
for (const hit of results) {
  // hit: { chunk_id, score (0-1), text, source_url, page_title,
  //        source_type ("web"|"document"), match_type ("semantic") }
  console.log(hit.score.toFixed(2), hit.source_url);
  console.log(hit.text.slice(0, 300));
}

// ── Virtual filesystem ──────────────────────────────────
// VFS tree:  /source/website/<domain>/<page-slug>
//            /uploads/   — uploaded documents (PDF→text, images, CSV, …)
//            /agent/     — writable org memory (needs fs:write scope on key)
//            /skills/    — read-only skill definitions

// Run a shell command (tree, ls, cat, find, grep, head, wc)
const treeOutput = await hd.fs.shell("tree /source -L 3");  // returns stdout string

// Read a file's full content
const content = await hd.fs.read("/source/website/docs.example.com/getting-started");

// List a directory → [{ name, type: "dir"|"file", size? }]
const entries = await hd.fs.list("/uploads");

// Write to /agent/ (requires fs:write scope)
await hd.fs.write("/agent/notes/summary.md", "# Summary\n...");

// Delete from /agent/ (requires fs:write scope)
await hd.fs.delete("/agent/notes/summary.md");

// ── Upload a document (raw fetch — SDK doesn't wrap multipart yet) ──
// Allowed: PDF, PNG, JPEG, WEBP, TXT, MD, CSV  (max 10 MB)
const form = new FormData();
form.append("file", fileBlob, "report.pdf");
const doc = await fetch("https://api.humandelta.ai/v1/documents", {
  method: "POST",
  headers: { Authorization: "Bearer hd_live_..." }, // no Content-Type — browser sets multipart boundary
  body: form,
}).then(r => r.json());
// doc: { doc_id, doc_name, status: "processing"|"ready"|"failed" }

// ── Errors ──────────────────────────────────────────────
// All API errors → { detail: string }
// 400 bad body | 401 bad key | 403 missing scope (e.g. fs:write)
// 404 not found | 429 rate limit — back off & retry | 500 server error

POST
/v1/indexes
create and start an index job
Create and start a crawl job. The job enters `queued` status immediately and begins processing in the background. Poll `GET /v1/indexes/{id}` until `status` is `completed` before running search.
PARAMETERS

source_type
string
required
Type of source to index. Currently `"website"` is supported.
name
string
optional
Human-readable label for this index job.
website.url
string
required
Seed URL to start crawling from.
website.max_pages
number
optional
Maximum number of pages to crawl. Defaults to 100, max 500. Requests above 500 return a 400 error.
REQUEST
curl
Python
TypeScript
typescript

import { HumanDelta } from "humandelta";

const hd = new HumanDelta({ apiKey: "hd_live_..." });
const job = await hd.indexes.create("https://docs.example.com", {
  maxPages: 50,
  name: "Help Center",
});
console.log(job.id, job.status); // idx_01j9..., queued
RESPONSE
json

{
  "index_id": "idx_01j9...",
  "status": "queued",
  "org": "your-org-slug",
  "source_type": "website",
  "seed_url": "https://docs.example.com",
  "message": "Index job queued. Poll GET /v1/indexes/{index_id} for progress."
}

GET
/v1/indexes
list index jobs for your org
Return all index jobs for your organization, newest first. Use `limit` and `offset` to paginate through large lists.
PARAMETERS

limit
number
optional
Maximum number of results to return. Default 20, max 100.
offset
number
optional
Number of results to skip for pagination.
REQUEST
curl
Python
TypeScript
typescript

import { HumanDelta } from "humandelta";

const hd = new HumanDelta({ apiKey: "hd_live_..." });
const jobs = await hd.indexes.list({ limit: 20 });
for (const job of jobs) {
  console.log(job.id, job.status, job.name);
}
RESPONSE
json

[
  {
    "index_id": "idx_01j9...",
    "org": "your-org-slug",
    "name": "Help Center",
    "source_type": "website",
    "status": "completed",
    "stages": { "discover": "completed", "fetch": "completed", "parse": "completed", "chunk": "completed", "embed": "completed", "store": "completed" },
    "pages_discovered": 38,
    "pages_fetched": 38,
    "pages_indexed": 38,
    "pages_failed": 0,
    "created_at": "2025-09-12T14:22:01Z",
    "updated_at": "2025-09-12T14:25:00Z",
    "seed_url": "https://docs.example.com"
  }
]

GET
/v1/indexes/{id}
get status and stage breakdown
Get current status and stage-level progress for a single index job. Each stage (discover → fetch → parse → chunk → embed → store) reports individually. Poll this endpoint until `status` is `completed` before querying search.
PARAMETERS

id
string
required
The `index_id` returned by `POST /v1/indexes`.
REQUEST
curl
Python
TypeScript
typescript

import { HumanDelta } from "humandelta";

const hd = new HumanDelta({ apiKey: "hd_live_..." });

// fetch once
const job = await hd.indexes.get("idx_01j9...");
console.log(job.status);

// or block until done
await job.wait();
console.log("Done:", job.status);
RESPONSE
json

{
  "index_id": "idx_01j9...",
  "org": "your-org-slug",
  "name": "Help Center",
  "source_type": "website",
  "status": "running",
  "stages": {
    "discover": "completed",
    "fetch": "running",
    "parse": "pending",
    "chunk": "pending",
    "embed": "pending",
    "store": "pending"
  },
  "current_phase": "Fetching pages",
  "pages_discovered": 38,
  "pages_fetched": 12,
  "pages_indexed": 8,
  "pages_failed": 0,
  "created_at": "2025-09-12T14:22:01Z",
  "updated_at": "2025-09-12T14:22:45Z",
  "seed_url": "https://docs.example.com"
}

cancel a running job
Cancel a running index job. Has no effect on jobs that are already `completed`, `failed`, or `cancelled`. The job transitions to `cancelled` status immediately.
PARAMETERS

id
string
required
The `index_id` of the job to cancel.
REQUEST
curl
Python
TypeScript
typescript

import { HumanDelta } from "humandelta";

const hd = new HumanDelta({ apiKey: "hd_live_..." });
const job = await hd.indexes.get("idx_01j9...");
await job.cancel();
RESPONSE
json

{
  "index_id": "idx_01j9...",
  "status": "cancelled",
  "message": "Index job cancelled."
}

vector search (crawl chunks and/or org documents)
Run semantic vector search over indexed web pages and/or uploaded org documents. Returns scored chunks with source context. Results are ranked by cosine similarity — higher score means closer semantic match.
PARAMETERS

query
string
required
Natural language query to search for.
top_k
number
optional
Number of results to return. Range 1–20, default 5.
sources
string[]
optional
Which corpora to search. `"web"` for crawled pages, `"documents"` for uploaded files. Omit to search both.
index_id
string
optional
Scope search to a single index. Omit to search all indexes in your org.
REQUEST
curl
Python
TypeScript
typescript

import { HumanDelta } from "humandelta";

const hd = new HumanDelta({ apiKey: "hd_live_..." });
const results = await hd.search("How do I reset my password?", 5);

for (const r of results) {
  console.log(r.score.toFixed(2), r.source_url);
  console.log(r.text.slice(0, 200));
}
RESPONSE
json

{
  "results": [
    {
      "chunk_id": "chunk:123",
      "score": 0.72,
      "raw_score": 0.72,
      "text": "To reset your password, go to Account Settings and click Forgot password.",
      "source_url": "https://docs.example.com/account/password",
      "page_title": "Account Settings",
      "source_type": "web",
      "match_type": "semantic",
      "doc_id": null,
      "score_kind": "cosine"
    }
  ],
  "query": "How do I reset my password?",
  "total": 5
}

virtual KB filesystem (shell, read, stat, write, delete)
Execute an operation on the org's KB virtual filesystem. The tree mirrors your indexed sources under `/source/`, uploaded documents under `/uploads/`, and shared agent memory under `/agent/`. Use `shell` for exploration, `read` to fetch a specific file, and `write`/`delete` to manage agent memory.
PARAMETERS

op
string
optional
`shell` | `read` | `stat` | `write` | `delete`. Defaults to `shell`.
cmd
string
optional
Shell command to run (for `op=shell`). Supports `tree`, `ls`, `cat`, `find`, `grep`.
path
string
optional
Filesystem path (for `read`, `stat`, `write`, `delete`).
content
string
optional
File content to write (for `op=write`, `/agent/` only).
REQUEST
curl
Python
TypeScript
typescript

import { HumanDelta } from "humandelta";

const hd = new HumanDelta({ apiKey: "hd_live_..." });

// read a file
const content = await hd.fs.read("/source/website/getting-started.md");
console.log(content.slice(0, 500));

// list a directory
const entries = await hd.fs.list("/source/website");
for (const e of entries) {
  console.log(e.path, e.is_dir ? "DIR" : "");
}

// run a shell command
const tree = await hd.fs.shell("tree -L 3 /memory");
console.log(tree);
RESPONSE
json

{
  "ok": true,
  "op": "read",
  "found": true,
  "path": "/source/website/getting-started.md",
  "content": "# Getting started\n...",
  "elapsed_ms": 42
}

GET
/v1/fs
convenience shell or stat (query: cmd, path)
Convenience GET variant of the filesystem endpoint — no JSON body needed. Defaults to running `tree -L 4 /memory` if no `cmd` is provided. Useful for quick exploration and health checks.
PARAMETERS

cmd
string
optional
Shell command to run. Defaults to `tree -L 4 /memory`.
path
string
optional
Path to stat instead of running a shell command.
REQUEST
curl
Python
TypeScript
typescript

import { HumanDelta } from "humandelta";

const hd = new HumanDelta({ apiKey: "hd_live_..." });

// GET /v1/fs defaults to: tree -L 4 /memory + head of SOURCES.md
// Use hd.fs.shell() for the same effect with custom cmd
const output = await hd.fs.shell("tree -L 2 /source");
console.log(output);
RESPONSE
json

{
  "ok": true,
  "op": "shell",
  "cmd": "tree /source --depth 2",
  "stdout": "/source/website/...",
  "stderr": "",
  "exit_code": 0,
  "truncated": false,
  "sources": ["website", "zendesk"],
  "elapsed_ms": 120
}

POST
/v1/documents
upload a file into your org library
Upload a file to your org's document library. The file is extracted, chunked, and embedded so it's included in `/v1/search` results when `sources` includes `"documents"`. Supports PDF, images, markdown, CSV, and plain text.
PARAMETERS

file
file
required
The file to upload (multipart/form-data). Max 10 MB. Supported: PDF, PNG, JPEG, WEBP, TXT, MD, CSV.
category
string
optional
Optional label to group documents (e.g. `onboarding`, `policies`).
REQUEST
curl
Python
TypeScript
typescript

// Use curl or the Python SDK for multipart uploads.
// Node.js FormData example:
import { HumanDelta } from "humandelta";
// hd.documents.upload is available in the Python SDK.
// For Node, use native fetch with FormData:
const form = new FormData();
form.append("file", new Blob([fileBytes]), "faq.pdf");
form.append("category", "onboarding");
const res = await fetch("https://api.humandelta.ai/v1/documents", {
  method: "POST",
  headers: { Authorization: "Bearer hd_live_..." },
  body: form,
});
const doc = await res.json();
console.log(doc.document.id);
RESPONSE
json

{
  "success": true,
  "document": {
    "id": "doc_01j9...",
    "doc_name": "faq.pdf",
    "file_type": "pdf",
    "category": null,
    "file_size": 328144,
    "uploaded_by": "you@company.com",
    "created_at": "2026-03-19T02:03:49.102Z"
  }
}

GET
/v1/documents
list uploaded files for your org
List all uploaded documents for your organization. Optionally filter by category. Returns document metadata — use `GET /v1/documents/{id}/preview` to retrieve extracted text content.
PARAMETERS

category
string
optional
Filter results to documents with this category label.
REQUEST
curl
Python
TypeScript
typescript

import { HumanDelta } from "humandelta";

const hd = new HumanDelta({ apiKey: "hd_live_..." });
const docs = await hd.documents.list();
for (const doc of docs) {
  console.log(doc.doc_id, doc.doc_name, doc.file_type);
}
RESPONSE
json

{
  "documents": [
    {
      "id": "doc_01j9...",
      "doc_name": "faq.pdf",
      "file_type": "pdf",
      "category": null,
      "file_size": 328144,
      "uploaded_by": "you@company.com",
      "created_at": "2026-03-19T02:03:49.102Z"
    }
  ],
  "total": 1
}

GET
/v1/documents/{id}/preview
get extracted text for a document
Retrieve the full extracted text content for a document. Useful for verifying what was indexed, debugging retrieval issues, or feeding content directly into an LLM prompt.
PARAMETERS

id
string
required
The document ID (`doc_01j9...`) returned when uploading.
REQUEST
curl
Python
TypeScript
typescript

import { HumanDelta } from "humandelta";

const hd = new HumanDelta({ apiKey: "hd_live_..." });
const text = await hd.documents.preview("doc_01j9...");
console.log(text.slice(0, 500));
RESPONSE
json

{
  "id": "doc_01j9...",
  "doc_name": "faq.pdf",
  "file_type": "pdf",
  "file_size": 328144,
  "content_text": "Extracted text from the document...",
  "uploaded_by": "you@company.com",
  "created_at": "2026-03-19T02:03:49.102Z"
}

DELETE
/v1/documents/{id}
remove a file from org library
Permanently delete an uploaded document from your org library. The file and its indexed chunks are removed and will no longer appear in search results.
PARAMETERS

id
string
required
The document ID to delete.
REQUEST
curl
Python
TypeScript
typescript

import { HumanDelta } from "humandelta";

const hd = new HumanDelta({ apiKey: "hd_live_..." });
await hd.documents.delete("doc_01j9...");
RESPONSE
json

{
  "success": true
}