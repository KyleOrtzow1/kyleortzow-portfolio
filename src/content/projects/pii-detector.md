---
title: PII Detector
order: 3
year: 2026
note: finds personal details in text
summary: A language model trained to find names, addresses and other personal details in text, so they can be removed.
marker: { letter: 4, side: top }
figure: redaction
tools: [Python, PyTorch, Transformers, seqeval, Gradio]
links:
  - { label: Source on GitHub, href: 'https://github.com/DL-data1/csc671-pii-detection' }
---

This was a team project for a deep learning course. I trained the model and tuned it.

It marks six kinds of personal detail: names, email addresses, phone numbers, street addresses, usernames and personal web addresses.

## How I trained it

The model is DistilBERT, a small general-purpose language model, trained on 3,547 documents. Long documents are split into overlapping pieces, and the predictions are combined, so that nothing is cut off.

To choose the final version, I changed one setting at a time.

- I first repeated the same run with different random seeds, to see how much the score moves by chance.
- I decided in advance that a change had to beat that margin to count.
- I also removed one style of document from training and tested on it, to check that the model handles unfamiliar text.

The largest improvement came from a version of DistilBERT that ignores capital letters.

## How well it works

On 444 test documents that played no part in training or tuning, the model scored 0.98 F1, where 1 is perfect. A detail only counts if the model finds exactly the right words and names the right kind.

It has a clear weakness. It often misses phone numbers written like 415-555-1234, because that format never appears in the training data.
