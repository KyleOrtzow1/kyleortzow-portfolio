---
title: MTGTag
order: 6
year: 2025
note: reads 33,424 Magic cards
summary: A model that sorts Magic cards by what they do, such as drawing cards or removing threats. It uses 83 labels that aren't printed on any card.
key: Each dot is 100 cards. The red ones I labeled by hand.
marker: { letter: 9, side: bottom }
figure: card-dots
tools: [Python, PyTorch, Transformers, scikit-learn, Pandas]
links:
  - { label: Source on GitHub, href: 'https://github.com/KyleOrtzow1/MTGTag' }
---

Magic cards describe themselves in a language of their own. Players sort them by what they do, such as drawing cards, removing threats or producing mana, but nothing printed on the card says so.

MTGTag reads the rules text and assigns any of 83 such labels, often several to one card.

## How it was trained

1. **Learn the language.** DistilBERT, a small general-purpose language model, first read the text of 33,424 cards to pick up the vocabulary.
2. **Learn the labels.** It was then trained on 5,000 cards that I labeled by hand.
3. **Tune each label.** Every label got its own cutoff, because a rare one needs different treatment from a common one.

## How well it works

The final model reaches an F1 score of 0.91, where 1 is perfect. Before the cutoffs were tuned it scored 0.84, so that last step mattered.

Training takes about 35 minutes on a GPU, after roughly two hours of reading.
