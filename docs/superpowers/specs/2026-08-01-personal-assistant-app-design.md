# Axon — Personal Assistant Desktop App — Design Spec

**Date:** 2026-08-01
**Status:** Approved design, pending user spec review
**Name:** Axon (chosen by user)

## 1. What This Is

A personal AI assistant desktop application (own dock icon, own window) that runs
entirely on the user's PC, powered by the **Claude Agent SDK (TypeScript)** billing
against the user's **Claude Code subscription** — no hosting, no API pay-per-token,
single user only (subscription terms prohibit serving others).

Core concept: the app is organized into **sections**. A section is a named bundle of
skills + a tool policy + a default model. Opening a section starts a chat with exactly
those skills loaded as the operating context for everything typed in that chat.

This is a **new standalone project** (not part of the AI Dashboard repo). This spec
lives in the AI Dashboard repo only because that's where brainstorming happened.

## 2. Non-Goals

- No multi-user support, no auth beyond the single OAuth token
- No cloud sync or remote hosting
- v1 does not modify or read the user's other Obsidian vaults — only its own vault
- No mobile

## 3. Architecture

```
┌─────────────────────────────────────────┐
│  Renderer (React + Tailwind)            │  sidebar, chat, builder, history,
│                                         │  brain graph, settings
├────────────── IPC ──────────────────────┤
│  Main process (Node)                    │
│   ├─ Agent service (@anthropic-ai/      │  one SDK session per chat
│   │    claude-agent-sdk)                │
│   ├─ Skill manager                      │  installs skills from URLs
│   ├─ Vault service                      │  Obsidian vault create/sync/index
│   └─ Store (SQLite, better-sqlite3)     │  sections, skills, chats, messages
└─────────────────────────────────────────┘
```

- **Shell:** Electron. Single app process model, one language (TypeScript) end-to-end.
  Tauri and a Python sidecar were considered and rejected for v1 (both add a second
  runtime / process-management complexity without functional gain).
- **Auth:** one-time setup screen; user pastes the token from `claude setup-token`.
  Stored encrypted via Electron `safeStorage` (macOS Keychain). Passed to the SDK as
  `CLAUDE_CODE_OAUTH_TOKEN`.
- **Session startup:** the app maintains a per-section workspace folder under Electron
  `userData` (e.g. `.../sections/<slug>/`) whose `.claude/skills/` contains that
  section's installed skills. SDK sessions run with that folder as cwd, so only the
  section's skills are visible. The session opens with a startup instruction: load
  these skills and operate through them for the entire chat, plus the section's
  optional extra startup prompt.
- **Tool policy:** stored per section as capability flags — chat-only / read files /
  write files / run code / web — mapped to SDK `allowedTools` / `disallowedTools` /
  permission settings at session start.
- **Streaming:** responses stream token-by-token main → renderer over IPC events;
  messages are persisted to SQLite on completion (partial content persisted if a
  session dies mid-response).

## 4. Screens

1. **Main window** — left sidebar of sections (icon + name, reorderable), "+" opens
   the section builder.
2. **Chat view** — per section. New chat = fresh SDK session with section skills.
   Skill chips above the input show what's loaded. Model dropdown next to the input
   (Opus / Sonnet / Haiku; defaults from the section, per-chat override, recorded per
   chat). **"+ Add context"** opens a picker of past chats from any section; the
   selected transcript is injected into the current session as context.
3. **Artifacts pane** — second panel in chat view. HTML artifacts, mermaid diagrams,
   and figures render live in a sandboxed webview instead of appearing as code blocks.
   Artifacts are saved with the chat and exportable to the vault.
4. **Section builder** — name, icon/color, skill list (paste GitHub repo or marketplace
   URL, per-row Install button + status), tool-policy toggles, default model, optional
   extra startup prompt.
5. **History** — past chats grouped by section, read-only transcript view.
6. **Brain graph** — see §7.
7. **Settings** — auth token, global default model, data folder, vault path,
   create/re-point vault.

## 5. Skill Installation

- Input: GitHub repo URL or claudemarketplaces.com skill URL.
- The skill manager downloads/clones into a managed folder
  (`userData/skills/<skill-slug>/`), validates a `SKILL.md` exists, and records it in
  SQLite. Sections reference installed skills via a join table; the per-section
  workspace symlinks them in (single install, many sections can share a skill).
- Install states shown in the builder: installing / installed / failed (with reason).
  A failed skill never blocks its section — it is marked unavailable.

## 6. Storage (SQLite, one .db file in userData)

| Table | Contents |
|---|---|
| `sections` | name, icon, color, tool policy (JSON), extra startup prompt, default model, sort order |
| `skills` | name, source URL, local path, installed date |
| `section_skills` | section ↔ skill join |
| `chats` | section id, auto-generated title, model used, created/updated timestamps |
| `messages` | chat id, role, content, timestamp |

SQLite is the source of truth; the Obsidian vault is a projection of it. Backup = copy
one file.

## 7. Obsidian Vault + Brain Graph

**Vault creation.** On first run (or from Settings) the app creates a fresh Obsidian
vault at a user-chosen location (default `~/AssistantVault`), including `.obsidian`
config so the folder opens directly in Obsidian. Structure:

```
AssistantVault/
├── Notes/      chat transcripts, paper summaries, research reports
│               (one .md per chat/summary, with [[wikilinks]])
├── Visuals/    artifacts: diagrams (.svg), figures, HTML explainers,
│               embedded/linked from their notes
└── PDFs/       source papers dropped in by the user or downloaded (e.g. arXiv);
                summaries link back to their PDF
```

**Sync.** At chat end (and via a manual "sync to vault" button) the app writes the
chat as a markdown note: frontmatter (section, date, model, tags) + readable
transcript. An end-of-chat model pass extracts topics, papers, and concepts mentioned
and turns them into `[[wikilinks]]`, so related chats/papers/topics cluster in the
graph. Notes go to `Notes/<Section>/<chat-title>.md`. The app only writes inside its
own vault.

**Brain graph screen.** Interactive force-directed graph of the whole vault:

- Typed, colored nodes: chat notes, paper summaries, topics, visuals, PDFs. Edges
  from wikilinks.
- **Search-to-highlight:** typing a query (e.g. "LLMs") searches the whole vault
  (titles, content, tags); matches light up, everything else dims; a side panel lists
  matching notes and PDFs — click to preview a note, open an artifact, or open the PDF.
- **Topic filtering:** click a topic node or pick from a tag list to isolate a cluster.
- The graph is built by parsing the vault **from disk** (markdown links + tags), with
  a SQLite FTS index refreshed on file changes — so notes added manually in Obsidian
  appear too. Canvas force layout; must stay smooth at thousands of notes.

## 8. Starter Sections (pre-seeded, user-editable like any section)

| Section | Skills | Tool policy | Notes |
|---|---|---|---|
| **Writing** | [humanizer](https://github.com/blader/humanizer), [beautiful-prose](https://claudemarketplaces.com/skills/sickn33/antigravity-awesome-skills/beautiful-prose) | chat-only | Humanized, well-crafted message/prose writing |
| **Paper Summarizer** | [Deep-Research-skills](https://github.com/Weizhena/Deep-Research-skills), [notebooklm](https://claudemarketplaces.com/skills/pleaseprompto/notebooklm-skill/notebooklm) | read files + web | User drops PDFs / arXiv links; output = visual explainer (method diagrams, figures, key results) in the artifacts pane, exported to vault. NotebookLM offloads bulk document Q&A/summarization to save Claude subscription tokens; Claude orchestrates and produces the final explainer. |
| **Deep Research** | [Deep-Research-skills](https://github.com/Weizhena/Deep-Research-skills), [notebooklm](https://claudemarketplaces.com/skills/pleaseprompto/notebooklm-skill/notebooklm) | web + read files | Topic in → multi-step research → artifact-style report with diagrams |

| **Coding** | Karpathy skills (user supplies the exact repo/marketplace URL in the builder) | read files + write files + run code | Code writing/review guided by the Karpathy skill set |

Any other skill (e.g. arbitrary marketplace URLs) can be added to any section via the
builder.

## 9. Error Handling

- **Auth failure / expired token:** banner with "fix in Settings" link; chats never
  fail silently.
- **Subscription usage limit hit:** surface the limit message plainly ("usage limit,
  resets at X"); chat and history remain intact.
- **Skill install failure:** per-row failed status with reason; section still usable.
- **SDK session crash mid-response:** streamed content already persisted; one-click
  retry resumes with full context.
- **Vault moved/deleted:** brain screen detects and prompts to re-point or recreate;
  chat features unaffected (SQLite is source of truth).

## 10. Testing

- Unit tests (Vitest): store layer, skill installer, vault exporter + wikilink
  generation, vault parser/indexer.
- Agent service tested against a mocked SDK (no live token usage in tests).
- UI/feature testing done manually by the user, per their standard workflow.

## 11. Build Phases

1. **Core chat** — Electron shell, auth setup, streaming chat + model picker,
   transcripts in SQLite
2. **Sections** — builder, skill install from URLs, tool policies, skills loaded on
   chat start
3. **History** — browse past chats, pull chat into new session as context
4. **Artifacts pane** — live rendering of HTML/diagrams/figures
5. **Vault** — create Obsidian vault, sync chats as wikilinked notes, export visuals
   + PDFs
6. **Brain graph** — filterable, search-to-highlight graph screen
7. **Starter sections** — pre-seed Writing, Paper Summarizer, Deep Research

Each phase leaves the app usable. Phases map to separate implementation plans.

## 12. Implementation Notes

- All UI work is done with the **frontend-design** skill and the **impeccable** skill
  loaded, so the app looks intentional and polished rather than default-Tailwind.
  (User may name additional design skills; add them here.)
- Standard session workflow applies: plan → sub-agents → code review agent →
  build-check agent → user tests manually.
