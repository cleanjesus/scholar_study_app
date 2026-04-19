Overview
Human Delta provides a knowledge infrastructure designed to help AI agents understand specific projects by indexing documentation, schemas, and code. It offers a REST API to retrieve ranked, grounded context for AI models.
+1

The Problem & Solution
The Problem

Current AI agents are "smart" but lack project-specific context, leading to:

Hallucinated APIs: Models confidently call non-existent endpoints.
+1

Wrong Conventions: Agents ignore specific stack patterns, naming, and architecture decisions.
+2

No Project Memory: Every prompt starts from zero because READMEs and design docs are "invisible" to the model.
+1

The Fix

The platform provides a retrieval layer that gives project-specific context back to the agent with one API call.

Index Everything: Point the service at a repo, API spec, or schema.

Query Fast: Retrieve scored context chunks in milliseconds.

Universal Compatibility: Works with any framework (LangChain, LlamaIndex) or model via standard REST.
+1

Technical Implementation
1. Ingesting Knowledge

Users can provide data through two primary methods:

Crawl a Website: POST /v1/indexes with a URL and a max_pages limit.
+3

Upload Files: POST /v1/documents supports PDF, YAML, MD, TXT, and DOCX.
+2

Management: You can poll for indexing completion using GET /v1/indexes/:id and re-index anytime to replace old data chunks.
+1

2. Search API

To retrieve context, agents call the search endpoint:

Endpoint: POST https://api.humandelta.ai/v1/search.

Authentication: Requires a Bearer Token (API Key).

Results: Returns content chunks with a cosine similarity score to indicate confidence.
+1

3. Virtual Filesystem (POSIX Shell)

The platform allows agents to treat the knowledge base like a filesystem.

Browse: Use GET /v1/fs?cmd=tree to view the document structure.

Operations: Supports read operations for specific paths or arbitrary shell commands like grep to find specific strings across all docs.
+1

Use Cases
Coding Agents: Generates code that fits a specific stack without hallucinating imports.

Docs-Grounded Q&A: Answers questions with exact source citations instead of guesses.

API Integration: Indexes OpenAPI specs so agents know exact endpoints and parameters.

Research/RAG Pipelines: Surfaces relevant chunks from papers or datasets before the LLM generates a response.

Getting Started
Get a Key: Sign in with a Fetch email at dev.humandelta.ai.

Index Stuff: Upload documents or crawl a project URL.

Search: Use the /v1/search endpoint in your agent's logic.

Support: Help is available via the #human-delta channel on Discord. The service is free during the hackathon.
+3