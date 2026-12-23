# AI Dashboard

A personal dashboard for keeping up with AI: company news sorted by topic, a learning board, and a tool that tailors a CV to a job description. It runs locally for one person.

## How it works

```mermaid
flowchart LR
  App["React app<br/>news, learning, CV"] <--> API["Express API"]
  API <--> DB[("PostgreSQL")]
  API -- when news is stale --> Feed["Newsdata.io"]
  Feed --> Groq["Groq<br/>sorts and summarises"]
  Groq --> DB
  API <-- CV and job description --> Claude["Claude<br/>tailors the CV"]
```

News is served from the database straight away. If it is more than 30 minutes old, the API refreshes it in the background, so the page never waits for the feed or the model. The first visit to a company starts empty, so reload after a few seconds.

[![Map of the AI Dashboard codebase, made with GitDiagram](https://gitdiagram.com/utg1209/ai-dashboard/diagram.png)](https://gitdiagram.com/utg1209/ai-dashboard)

The card opens an interactive map of the code.

## What it does

- **Company news** for Anthropic, Google, Meta, Amazon, Microsoft and OpenAI. Each article is sorted into models, products, developments, research or funding, with a one-line summary.
- **Learning board.** Topics, a kanban board of tasks, and links saved under each task. An article can be added to the board from the news page.
- **CV manager.** Paste a CV or upload a PDF, add a job description, and watch the tailored version stream in. Every version is saved.

## Built with

React, Vite, Tailwind and Zustand in front. Node, Express and PostgreSQL behind. Groq (Llama 3.1 8B) handles the many small sorting jobs and Claude writes the CV. All API keys stay on the server.

## Run it

You need Node and Docker, plus keys for Newsdata.io, Groq and Anthropic.

```bash
cp .env.example .env      # add your keys
npm run install:all
npm run db:up
npm run db:migrate
npm start                 # http://localhost:5173
```

`npm run db:seed` fills the learning board with starter topics.

## Where things are

| Path | What is there |
| --- | --- |
| `frontend/src/tabs/` | One folder per screen |
| `frontend/src/data/companies.json` | The companies to follow |
| `backend/src/routes/` | News, learning and CV endpoints |
| `backend/src/lib/llm.js` | Every call to Groq and Claude |
| `storage/` | Database schema and starter data |
| `docs/` | Decisions, plans and known pitfalls |

## Status

News, the learning board and the CV manager work. The Deployment Lab screen is a placeholder, and the job market screen and hosting are planned.
