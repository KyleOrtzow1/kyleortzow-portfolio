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

This was my term project for my high-performance computing class, and I did it alone. It asks what limits the speed of a language model: arithmetic, memory, or the connection between GPUs.

Each run used one node of Perlmutter, the supercomputer at the National Energy Research Scientific Computing Center, with up to four NVIDIA A100 GPUs.

## What I built

1. **A benchmark harness.** It times three sizes of the Qwen3 model in three number formats, with a few runs in a fourth, on one, two and four GPUs, across a range of batch sizes and prompt lengths.
2. **Compressed models.** I made the 8-bit and 4-bit versions myself and checked them against the originals.
3. **Hardware measurements.** Small tests recorded what the GPUs can really reach for arithmetic, memory and communication.
4. **A predictor.** It extends the Roofline model, a standard way to estimate performance from hardware limits. It was never fitted to the timings, so the comparison is a fair test.

I then profiled 34 of the setups in detail to see what was holding each one back.

## What I found

- **Large models on one GPU mostly behave as expected.** Reading the prompt is limited by arithmetic, and writing the answer in small batches is limited by memory.
- **The predictor is always too optimistic.** For reading the prompt, the typical error is 16%. For writing each token it is 48%.
- **Much of the missing time is a fixed cost.** Each step runs hundreds of short GPU programs, and each one costs a few microseconds however little work it has. In small batches, adding GPUs doesn't reduce that cost.
- **That cost limits scaling.** With four GPUs, the typical setup wrote its answer a little under twice as fast as with one, where four times would be ideal. Some setups of the smallest model were slower.
