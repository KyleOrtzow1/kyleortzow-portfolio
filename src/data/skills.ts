/** Where a skill was used: a project's file name, or a job from the experience section. */
type Place = { project: string } | { job: string };

export interface Skill {
  name: string;
  places: Place[];
}

const project = (id: string): Place => ({ project: id });
const fastly: Place = { job: 'Fastly' };

const perlmutter = project('perlmutter-inference');
const pii = project('pii-detector');
const oracle = project('mtg-search-agent');
const paperscout = project('paperscout');
const mtgtag = project('mtgtag');
const canvas = project('canvas-notion-sync');

export const skillGroups: { name: string; skills: Skill[] }[] = [
  {
    name: 'Machine learning',
    skills: [
      { name: 'Fine-tuning language models', places: [pii, mtgtag] },
      { name: 'Model evaluation and tuning', places: [pii, mtgtag] },
      { name: 'Bot detection models', places: [fastly] },
      { name: 'Quantization', places: [perlmutter] },
      { name: 'PyTorch and Transformers', places: [pii, mtgtag] },
    ],
  },
  {
    name: 'GPU and high-performance computing',
    skills: [
      { name: 'Multi-GPU inference with vLLM', places: [perlmutter] },
      { name: 'Performance modeling and profiling', places: [perlmutter] },
      { name: 'Supercomputer jobs with Slurm', places: [perlmutter] },
    ],
  },
  {
    name: 'Language model applications',
    skills: [
      { name: 'Agents and tool calling', places: [oracle, paperscout] },
      { name: 'Structured outputs', places: [oracle] },
      { name: 'Streaming responses', places: [oracle, paperscout] },
    ],
  },
  {
    name: 'Data and backend',
    skills: [
      { name: 'BigQuery and BigFrames', places: [fastly] },
      { name: 'FastAPI', places: [oracle] },
      { name: 'PostgreSQL', places: [oracle] },
      { name: 'SQLite', places: [paperscout] },
    ],
  },
  {
    name: 'Infrastructure',
    skills: [
      { name: 'Docker and Azure', places: [oracle] },
      { name: 'Cloudflare Workers', places: [paperscout] },
    ],
  },
  {
    name: 'Web',
    skills: [
      { name: 'TypeScript and React', places: [oracle, paperscout] },
      { name: 'Chrome extensions', places: [canvas] },
    ],
  },
];
