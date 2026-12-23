---
title: PaperScout
order: 4
year: 2026
note: a research assistant
summary: A research assistant that finds and summarizes arXiv papers. Every reader gets a private library, with nothing shared between them.
marker: { letter: 8, side: bottom }
figure: islands
tools: [TypeScript, React, Cloudflare Workers, Durable Objects, SQLite, Workers AI]
live: { label: Try PaperScout, href: 'https://cf_ai_paperscout.kyleortzow.workers.dev/' }
links:
  - { label: Source on GitHub, href: 'https://github.com/KyleOrtzow1/cf_ai_paperscout' }
---

Ask PaperScout about a topic and it searches arXiv, summarizes what it finds, and saves the papers you want to keep. Later you can ask questions about your own collection.

## One reader, one island

Each reader has a separate Durable Object, which is a small server with its own SQLite database. Papers, summaries and tags live there, so nothing is shared and nothing has to be filtered by user.

## What the assistant can do

It has five tools: search arXiv, summarize a paper, save one, list the library, and remove one. Removing a paper asks for confirmation first.

Summaries give the short version, the main contributions and the limitations. They are written from the abstract alone, and they say so.

The language model is Llama 3.3 70B, running on Cloudflare alongside everything else. Replies stream in as they are written.
