export interface OtherWork {
  /** The entry's address on the homepage, and its name in skills.ts. */
  id: string;
  name: string;
  /** A shorter name for the skills list. */
  short: string;
  inProgress?: boolean;
  text: string;
}

/** Work that is worth a few lines but doesn't have a project page. */
export const otherWork: OtherWork[] = [
  {
    id: 'evolved-networks',
    name: 'Evolved neural networks',
    short: 'Evolved networks',
    inProgress: true,
    text: 'A research project that uses evolution to search for better neural network designs. I’m building the training to spread across up to four rented GPUs on demand. It bids for low-cost machines that can be taken back at any time, so it has to stop and resume.',
  },
  {
    id: 'parallel-computing',
    name: 'Parallel computing on Perlmutter',
    short: 'Class projects',
    text: 'Five C++ class projects on matrix multiplication and image filtering, using OpenMP, CUDA and MPI on CPUs, a GPU and up to four nodes. Rearranging one matrix multiplication to use the processor’s cache better made it about 65 times faster. Spreading the basic version across 64 threads made it about 56 times faster.',
  },
  {
    id: 'ai-gateway',
    name: 'AI gateway',
    short: 'AI gateway',
    text: 'A service on a Raspberry Pi at home that gives my apps one address for models from several providers. It gives each app its own key and tracks its usage.',
  },
];
