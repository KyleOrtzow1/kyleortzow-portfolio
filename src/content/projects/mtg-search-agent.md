---
title: Spellseek
order: 4
year: 2025
note: a search that corrects itself
summary: Describe the Magic card you want in plain English. The system ranks every card, judges the most promising, and keeps looking until nothing better turns up.
marker: { letter: 5, side: bottom }
figure: search-loop
tools: [Python, TypeScript, FastAPI, React, PostgreSQL, Docker, NumPy, OpenRouter, WebSockets, Cloudflare Tunnel]
live: { label: Try Spellseek, href: 'https://spellseek.app/' }
links:
  - { label: Source on GitHub, href: 'https://github.com/KyleOrtzow1/mtg-search-agent' }
---

Scryfall, the main search engine for Magic cards, is powerful and unforgiving. It expects exact operators such as `ci<=wr` and `otag:removal`, and most players don't know them. Asking a language model to write one query is fragile too. It often returns too few cards, too many, or the wrong ones.

Spellseek keeps its own copy of the cards instead, refreshed daily. Each round can rank all of them at almost no cost, and models only read the most promising ones.

## How a search runs

1. **Rank.** Every card your filters allow is ranked by its tags, its words and its meaning. The first round uses your own words.
2. **Judge.** A small, cheap model decides whether each promising card does the job, only helps, or does neither. The next ranking also looks for cards like the ones that fit.
3. **Rethink.** Meanwhile a writing model plans other angles to search. It reads the best cards and the near misses, then writes new angles.
4. **Check.** The search stops when the newest angles add nothing to the top 20, and neither do 60 random cards it had passed over.

Ten rounds is the limit. A more careful model then checks the best cards again and puts them in order. Each step streams to the browser over a WebSocket, so you can watch the search think.

## Choices worth explaining

**No agent framework.** The model calls are plain Python with structured outputs. The control flow is easy to read and easy to test.

**It looks for the best, not for enough.** Finding plenty of good cards never ends a search. Only failing to find better ones does.

**One worker, on purpose.** Live searches are held in memory so that a dropped connection can resume. That limits it to a single server process, and the limit is documented.

**Tests use a real database.** Each run starts PostgreSQL in a container and rolls back after every test.

It first ran on Azure. Now it runs on a Raspberry Pi at home, behind a Cloudflare Tunnel, with Google sign-in.
