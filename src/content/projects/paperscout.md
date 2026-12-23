---
title: PaperScout
order: 5
year: 2026
note: finds and summarizes papers
summary: A research assistant for arXiv papers. It decides for itself when to search, when to summarize, and when to look through what you have already saved.
key: Each island is a topic, and each page is a saved paper.
marker: { letter: 8, side: top }
figure: islands
tools: [TypeScript, React, Cloudflare Workers, Durable Objects, SQLite, Workers AI]
live: { label: Try PaperScout, href: 'https://cf_ai_paperscout.kyleortzow.workers.dev/' }
links:
  - { label: Source on GitHub, href: 'https://github.com/KyleOrtzow1/cf_ai_paperscout' }
---

Ask PaperScout about a topic and it searches arXiv, summarizes what it finds, and saves the papers you want to keep. Later you can ask questions about your own collection.

## How it decides

You write in plain English, and the model picks the next step. It has five tools: search arXiv, summarize a paper, save one, list the library, and remove one. It can take up to ten steps before it answers, and it asks before it removes anything.

Summaries give the short version, the main contributions and the limitations. They are written from the abstract alone, and they say so.

The language model is Llama 3.3 70B, running on Cloudflare alongside everything else. Replies stream in as they are written.

## Where it runs

It runs entirely on Cloudflare. Papers, summaries and tags are kept in a Durable Object, a small server with its own SQLite database, so there is no separate database to run.
