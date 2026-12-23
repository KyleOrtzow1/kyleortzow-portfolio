---
title: Perlmutter Inference Study
short: Perlmutter
order: 2
year: 2026
note: 489 setups on a supercomputer
summary: I timed language models on the Perlmutter supercomputer in 489 different setups, and built a model that predicts how long each one takes.
key: Each dot is one setup. Red ones used four GPUs. On the line, the prediction would be exact.
marker: { letter: 3, side: bottom }
figure: timing-chart
tools: [Python, vLLM, PyTorch, LLM Compressor, NVIDIA Nsight, Slurm, NVIDIA A100 GPUs]
links: []
---

This was my term project for my high-performance computing class, and I did it alone. It asks what limits the speed of a language model: the processor, the memory, or the connection between GPUs.

I ran it on one node of Perlmutter, the supercomputer at the National Energy Research Scientific Computing Center, using up to four NVIDIA A100 GPUs.

## What I built

1. **A benchmark harness.** It times three sizes of the Qwen3 model in four number formats, on one, two and four GPUs, across a range of batch sizes and prompt lengths.
2. **Compressed models.** I made the 8-bit and 4-bit versions myself and checked them against the originals.
3. **Hardware measurements.** Small tests recorded what the GPUs can really reach for arithmetic, memory and communication.
4. **A predictor.** It extends the Roofline model, a standard way to estimate performance from hardware limits. It was never adjusted to fit the timings, so the comparison is a fair test.

I then profiled 34 of the setups in detail to see what was holding each one back.

## What I found

- **Large models on one GPU behave as expected.** Reading the prompt is limited by arithmetic, and writing the answer in small batches is limited by memory.
- **The predictor is always too optimistic.** For reading the prompt, the typical error is 16%. For writing each token it is 48%.
- **The missing time is nearly constant.** Writing a token takes about 2 to 4 milliseconds longer than predicted, and adding GPUs doesn't reduce it.
- **That cost limits scaling.** On four GPUs, the largest model in its standard format wrote about 2.6 times faster than on one. The smallest gained about 1.5 times, and in some setups it was slower.
