---
title: Oracle Search
order: 2
year: 2025
note: a search that corrects itself
summary: Describe the Magic card you want in plain English. The system searches, judges its own results, and decides whether to try again.
marker: { letter: 4, side: bottom }
figure: search-loop
tools: [Python, TypeScript, FastAPI, React, PostgreSQL, Docker, Azure, OpenAI API, WebSockets]
live: { label: Try Oracle Search, href: 'https://brave-smoke-026065510.7.azurestaticapps.net/' }
links:
  - { label: Source on GitHub, href: 'https://github.com/KyleOrtzow1/mtg-search-agent' }
---

Scryfall, the main search engine for Magic cards, is powerful and unforgiving. It expects exact operators such as `ci<=wr` and `otag:removal`, and most players don't know them. Asking a language model to write one query is fragile too. It often returns too few cards, too many, or the wrong ones.

Oracle Search lets the model iterate instead.

## How a search runs

1. **Write.** A model turns the request, the filters and what earlier rounds found into a Scryfall query. It can look up real tag names as it goes.
2. **Score.** A cheaper model rates each new card for relevance and power, up to 30 calls at a time. Cards scored in an earlier round are not scored again.
3. **Decide.** A third call reads the original request and statistics about the results, such as the share that were relevant and the spread of scores. It stops, or explains what to change next.

Five rounds is the limit. Each step streams to the browser over a WebSocket, so you can watch the search think.

## Choices worth explaining

**No agent framework.** The three model roles are plain Python with structured outputs. The control flow is easy to read and easy to test.

**Decisions use numbers.** The stopping call sees computed statistics, not a summary written by another model.

**One worker, on purpose.** Live searches are held in memory so that a dropped connection can resume. That limits it to a single server process, and the limit is documented.

**Tests use a real database.** Each run starts PostgreSQL in a container and rolls back after every test.

It runs on Azure, with Google sign-in.
