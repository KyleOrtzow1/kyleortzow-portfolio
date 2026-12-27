/** Where a skill was used: a project's file name, an entry in other-work.ts, or a job from the experience section. */
type Place = { project: string } | { other: string } | { job: string };

export interface Skill {
  name: string;
  places: Place[];
}

const project = (id: string): Place => ({ project: id });
const fastly: Place = { job: 'Fastly' };

const perlmutter = project('perlmutter-inference');
const pii = project('pii-detector');
const spellseek = project('mtg-search-agent');
const paperscout = project('paperscout');
const mtgtag = project('mtgtag');
const canvas = project('canvas-notion-sync');
const coursework: Place = { other: 'parallel-computing' };
const gateway: Place = { other: 'ai-gateway' };

export const skillGroups: { name: string; skills: Skill[] }[] = [
  {
    name: 'Machine learning',
    skills: [
      { name: 'Fine-tuning language models', places: [pii, mtgtag] },
      { name: 'Model evaluation and tuning', places: [pii, mtgtag] },
      { name: 'XGBoost and feature engineering', places: [fastly] },
      { name: 'Quantization', places: [perlmutter] },
      { name: 'PyTorch and Transformers', places: [pii, mtgtag] },
    ],
  },
  {
    name: 'GPU and high-performance computing',
    skills: [
      { name: 'Multi-GPU inference with vLLM', places: [perlmutter] },
      { name: 'Performance modeling and profiling', places: [perlmutter] },
      { name: 'CUDA', places: [coursework] },
      { name: 'OpenMP and MPI', places: [coursework] },
      { name: 'Supercomputer jobs with Slurm', places: [perlmutter] },
    ],
  },
  {
    name: 'Language model applications',
    skills: [
      { name: 'Agents and tool calling', places: [paperscout] },
      { name: 'Search with embeddings', places: [spellseek] },
      { name: 'Structured outputs', places: [spellseek] },
      { name: 'Streaming responses', places: [spellseek, paperscout] },
    ],
  },
  {
    name: 'Data and backend',
    skills: [
      { name: 'BigQuery and BigFrames', places: [fastly] },
      { name: 'FastAPI', places: [spellseek] },
      { name: 'PostgreSQL', places: [spellseek] },
      { name: 'SQLite', places: [paperscout] },
    ],
  },
  {
    name: 'Infrastructure',
    skills: [
      { name: 'Docker and Azure', places: [spellseek] },
      { name: 'Cloudflare Tunnel', places: [spellseek] },
      { name: 'Cloudflare Workers', places: [paperscout] },
      { name: 'Self-hosted model gateway', places: [gateway] },
    ],
  },
  {
    name: 'Web',
    skills: [
      { name: 'TypeScript and React', places: [spellseek, paperscout] },
      { name: 'Chrome extensions', places: [canvas] },
    ],
  },
];
