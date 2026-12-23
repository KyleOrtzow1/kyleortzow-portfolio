---
title: Canvas–Notion Sync
order: 1
year: 2025
note: homework, filed by itself
summary: A Chrome extension that copies Canvas assignments into Notion every thirty minutes.
key: Each line is an assignment moving from its course into one list, sorted by due date.
marker: { letter: 1, side: top }
figure: sorted-list
tools: [JavaScript, Chrome extensions, Canvas API, Notion API, Web Crypto]
live: { label: Get it on the Chrome Web Store, href: 'https://chromewebstore.google.com/detail/canvas-notion-assignment/jfpfjddboheaahanhfllobpkpelhgomm' }
links:
  - { label: Source on GitHub, href: 'https://github.com/KyleOrtzow1/CanvasNotionSync' }
---

Many students plan in Notion while their courses live in Canvas. This extension keeps the two in step, so assignments appear without anyone copying them over.

## Being a good guest

The extension depends on two services it doesn't control, so most of the work went into behaving well when they push back.

- It stays under Notion's limits, with short bursts and a slower steady rate.
- When a service says to wait, it waits for as long as it was told.
- When two updates collide, it backs off and tries again, then falls back to one at a time.
- A cache of what has already been synced cut the time for each sync by about 80%.

## Keeping keys safe

Access keys are encrypted with AES-GCM before they are stored, and they stay on the student's own computer.

It is published in the Chrome Web Store and has more than 100 users.
