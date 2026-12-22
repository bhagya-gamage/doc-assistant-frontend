# API integration map

Read from the backend source (`doc-assistant-backend-complete`, version 0.2.0: Spring Boot 3.5, controllers, DTO records,
`SecurityConfig`, `GlobalExceptionHandler`). Every route below is called from `src/lib/endpoints.ts` (or `chatStream.ts` /
`useDocumentProgress.ts` for the two streams). The route list is cross-checked against the controllers by a script
(see README, "How this was verified").

## Authentication

| Fact | Backend behaviour | Frontend handling |
|---|---|---|
| Scheme | `Authorization: Bearer <JWT>`, HS256, stateless, no sessions, no CSRF | `lib/api.ts` adds the header; token kept in `localStorage` |
| Lifetime | `app.jwt.expiration-minutes` (default 1440) | `lib/jwt.ts` reads `exp`; `AuthContext` signs the user out at expiry with a notice |
| Refresh token | **none** | user signs in again |
| Logout endpoint | **none** (stateless) | token is deleted client-side and the query cache cleared |
| Missing/invalid token | `401` with **empty body** (`HttpStatusEntryPoint`) | global handler signs out and returns to `/login` |
| Bad credentials, duplicate email | `401` / `409` with `{status, error}` | shown inline on the form |
| Roles | **per workspace**: `VIEWER < EDITOR < OWNER` (no global roles) | `WorkspaceContext.role` gates the UI; the server still enforces |
| Non-member of a workspace | `404` (not 403) | falls back to a workspace the user belongs to |
| Too little role | `403` `{error: "You need the EDITOR role for this action"}` | shown as an error; the controls are hidden in the first place |

## Error body

`{ "status": 400, "error": "Validation failed", "details": { "field": "message" } }` (`details` only for validation).
Parsed in `readError()`; `details` is shown next to the matching form field.

## Endpoints

`{wid}` = workspace id. Role = minimum workspace role the backend requires.

### Auth
| Method | Path | Body | Response | Used by |
|---|---|---|---|---|
| POST | `/api/auth/register` | `{email, password (8-100), displayName}` | 201 `{token, user}` | Register page |
| POST | `/api/auth/login` | `{email, password}` | `{token, user}` | Sign-in page |
| GET | `/api/auth/me` | | `{id, email, displayName}` | session restore, Account page |

### Workspaces and members
| Method | Path | Role | Body | Response | Used by |
|---|---|---|---|---|---|
| GET | `/api/workspaces` | any | | `[{id, name, role, createdAt}]` | switcher, Account |
| POST | `/api/workspaces` | any | `{name}` | 201 workspace | "New workspace" |
| DELETE | `/api/workspaces/{wid}` | OWNER | | 204 | Members, danger zone |
| GET | `/api/workspaces/{wid}/members` | VIEWER | | `[{userId, email, displayName, role, joinedAt}]` | Members, Overview |
| POST | `/api/workspaces/{wid}/members` | OWNER | `{email, role: EDITOR\|VIEWER}` | 204 | Members |
| DELETE | `/api/workspaces/{wid}/members/{userId}` | OWNER, or yourself to leave | | 204 | Members |

### Documents
| Method | Path | Role | Notes |
|---|---|---|---|
| POST | `/api/workspaces/{wid}/documents` | EDITOR | multipart field `file`, PDF only, 25 MB; 202 `DocumentResponse` |
| GET | `/api/workspaces/{wid}/documents` | VIEWER | `[DocumentResponse]`, newest first, **not paged** |
| GET | `/api/workspaces/{wid}/documents/events` | VIEWER | **SSE**: `connected`, `progress` (a `DocumentResponse`) |
| GET | `/api/workspaces/{wid}/documents/{id}/file` | VIEWER | the PDF (viewer and download) |
| DELETE | `/api/workspaces/{wid}/documents/{id}` | EDITOR | 204 |
| GET | `/api/workspaces/{wid}/documents/{id}` | VIEWER | not called: the list and the progress stream carry the same data |

`DocumentResponse = {id, workspaceId, fileName, sizeBytes, pageCount, chunkCount, status, progress, errorMessage, createdAt}`,
`status` is `QUEUED | PARSING | CHUNKING | EMBEDDING | READY | FAILED`.

### Chat
| Method | Path | Role | Notes |
|---|---|---|---|
| POST | `/api/workspaces/{wid}/chat/stream` | VIEWER | body `{sessionId?, question, documentIds?}`; **SSE**: `meta`, `rewritten`, `sources`, `token`, `done {messageId, cited}`, `error` |
| GET | `/api/workspaces/{wid}/chat/sessions` | VIEWER | the caller's own sessions |
| GET | `/api/workspaces/{wid}/chat/sessions/{id}/messages` | VIEWER | `[{id, role, content, sources[], rewrittenQuery, feedback, createdAt}]` |
| DELETE | `/api/workspaces/{wid}/chat/sessions/{id}` | VIEWER (own) | 204 |
| PUT | `/api/workspaces/{wid}/chat/messages/{id}/feedback` | VIEWER | `{rating: 1\|-1\|0, comment?}`; 204 |

`Source = {index, documentId, fileName, page, snippet, passage, score, rerankScore}`.

### Evaluation
| Method | Path | Role | Notes |
|---|---|---|---|
| GET | `/api/workspaces/{wid}/eval/cases` | VIEWER | |
| POST | `/api/workspaces/{wid}/eval/cases` | EDITOR | `{question, expectedAnswer?, expectedDocumentId?, expectedPage?}`; 201 |
| POST | `/api/workspaces/{wid}/eval/cases/from-message/{messageId}` | EDITOR | only for thumbs-up answers; 201 |
| DELETE | `/api/workspaces/{wid}/eval/cases/{id}` | EDITOR | 204 |
| POST | `/api/workspaces/{wid}/eval/runs` | EDITOR | `{name?, pipelines?, topK?, judge?}`; 202; runs in the background |
| GET | `/api/workspaces/{wid}/eval/runs` | VIEWER | newest first |
| GET | `/api/workspaces/{wid}/eval/runs/{id}` | VIEWER | `{run, summary[], results[]}`; polled while `status = RUNNING` |

Pipelines: `vector`, `vector+rerank`, `hybrid`, `hybrid+rerank`.

## What the backend does not offer (so the frontend does not pretend to)

- **Token refresh, logout, password change, profile edit, password reset**: no endpoints. The Account page is read-only.
- **Pagination, search, sorting**: no query parameters on any list. Documents, test cases, runs and run results are
  paged, searched and filtered **in the browser** after the full list is loaded.
- **Global user administration**: roles exist only inside a workspace.
- **PUT/PATCH for documents, workspaces, members or test cases**: none (members are re-added to change a role).
