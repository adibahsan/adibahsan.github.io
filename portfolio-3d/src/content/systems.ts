/**
 * The three featured systems, each as one drawing with three states.
 *
 * All three are private, so the architecture stands in for the code, and it has
 * to be right: every box and arrow comes from the owner's role document or the
 * systems' own decision records. Claims are worded no more strongly than those.
 *
 * "Reranker" is deliberately not "cross-encoder". The service moved to a model
 * reranking (its ADR-0009), and the plain word is true of both.
 */

/** x, y, width, height on a 1200 x 430 board. */
export type Box = readonly [number, number, number, number]

export interface SystemNode {
  id: string
  title: string
  sub?: readonly string[]
  /**
   * box (the default): a component. accent: the point of the drawing. ghost: absent or unused.
   * frame: a boundary drawn around its parts, which can close up into a box.
   */
  kind?: 'box' | 'accent' | 'ghost' | 'query' | 'ranks' | 'wall' | 'report' | 'group' | 'frame'
  /** Where the node sits in each state. `null` means it is not in that state. */
  at: readonly [Box | null, Box | null, Box | null]
}

export interface SystemEdge {
  from: string
  to: string
  /** The state it belongs to. */
  step: 0 | 1 | 2
  both?: boolean
  /** A refusal or a loop back. Drawn dashed. */
  dashed?: boolean
  label?: string
  /** Loops over the top instead of taking the direct line. */
  over?: boolean
}

export interface Step {
  name: string
  /** Bold lead-in, then the plain sentence. */
  lead: string
  text: string
  /**
   * The same state read top to bottom, for narrow screens. Rows are joined by a
   * line, so a row that does not follow from the one above starts with a '-' entry,
   * which breaks the line and says why.
   */
  flow: readonly (readonly string[])[]
}

export interface System {
  name: string
  stack: readonly string[]
  status: string
  steps: readonly [Step, Step, Step]
  nodes: readonly SystemNode[]
  edges: readonly SystemEdge[]
  proof: readonly { value: string; label: string }[]
}

export const systems: readonly System[] = [
  {
    name: 'Restaurant Discovery Agent',
    stack: ['FastAPI', 'LangGraph', 'Qdrant', 'Python'],
    status: 'Private, hSenid Mobile',
    steps: [
      {
        name: 'Understand',
        lead: 'One question, several constraints.',
        text: 'A language model splits the sentence. Bank offers are looked up in a table, not inferred from a prompt.',
        flow: [['query'], ['understand'], ['geo', 'budget', 'offer', 'unused'], ['-Area to map zones, bank offer to a table', 'zones', 'table']],
      },
      {
        name: 'Retrieve',
        lead: 'Constraints filter, vectors find.',
        text: 'Dense and sparse searches run with the constraints as filters. The results are fused into one list, then a reranker puts it in order.',
        flow: [['query'], ['understand'], ['dense', 'sparse', 'filters'], ['qdrant'], ['fuse'], ['rerank'], ['ranks']],
      },
      {
        name: 'Gate',
        lead: 'Gated before release.',
        text: 'The evals run against a fixed reference set, so a better answer can be told from a merely different one.',
        flow: [['reference'], ['service'], ['evals'], ['gate'], ['release'], ['-If the gate says stop, it goes back to the service.'], ['-Traced throughout', 'trace']],
      },
    ],
    nodes: [
      {
        id: 'service',
        title: 'Discovery service',
        sub: ['the candidate release'],
        kind: 'frame',
        at: [[290, 0, 910, 430], [286, 0, 752, 430], [280, 115, 250, 120]],
      },
      {
        id: 'query',
        title: 'The question',
        sub: ['“somewhere in Colombo', 'under 5,000 LKR with a', 'Sampath Bank offer”'],
        kind: 'query',
        at: [[0, 145, 262, 140], [0, 35, 262, 140], null],
      },
      {
        id: 'understand',
        title: 'Query understanding',
        sub: ['LLM intent extraction'],
        kind: 'accent',
        at: [[316, 170, 226, 90], [304, 60, 220, 90], null],
      },
      { id: 'filters', title: 'Filters', sub: ['Colombo, under 5,000 LKR, Sampath Bank'], kind: 'group', at: [null, [450, 295, 568, 100], null] },
      { id: 'geo', title: 'Colombo', sub: ['geography'], at: [[630, 20, 210, 76], [462, 307, 150, 76], null] },
      { id: 'budget', title: 'Under 5,000 LKR', sub: ['budget'], at: [[630, 122, 210, 76], [632, 307, 180, 76], null] },
      { id: 'offer', title: 'Sampath Bank', sub: ['bank offer'], at: [[630, 224, 210, 76], [832, 307, 170, 76], null] },
      { id: 'unused', title: 'Cuisine, ambience', sub: ['not asked for'], kind: 'ghost', at: [[630, 326, 210, 76], null, null] },
      { id: 'zones', title: 'Map zones', sub: ['radius around an area'], at: [[936, 13, 240, 90], null, null] },
      { id: 'table', title: 'Offers table', sub: ['a lookup, not a guess'], kind: 'accent', at: [[936, 217, 240, 90], null, null] },
      { id: 'dense', title: 'Dense', sub: ['meaning'], at: [null, [564, 28, 124, 70], null] },
      { id: 'sparse', title: 'Sparse', sub: ['names'], at: [null, [564, 112, 124, 70], null] },
      { id: 'qdrant', title: 'Qdrant', sub: ['with filters'], at: [null, [724, 60, 134, 90], null] },
      { id: 'fuse', title: 'Fuse', sub: ['by rank'], at: [null, [894, 28, 124, 70], null] },
      { id: 'rerank', title: 'Reranker', sub: ['by fit'], kind: 'accent', at: [null, [894, 150, 124, 76], null] },
      { id: 'ranks', title: 'Results', kind: 'ranks', at: [null, [1062, 98, 138, 180], null] },
      { id: 'reference', title: 'Reference set', sub: ['fixed questions'], at: [null, null, [0, 125, 210, 100]] },
      { id: 'trace', title: 'Tracing', sub: ['on every model call'], at: [null, null, [285, 330, 240, 80]] },
      { id: 'evals', title: 'Eval harness', sub: ['scores the answers'], at: [null, null, [600, 125, 210, 100]] },
      { id: 'gate', title: 'Gate', sub: ['pass or stop'], kind: 'accent', at: [null, null, [880, 125, 140, 100]] },
      { id: 'release', title: 'Release', at: [null, null, [1090, 140, 110, 70]] },
    ],
    edges: [
      { from: 'query', to: 'understand', step: 0 },
      { from: 'understand', to: 'geo', step: 0 },
      { from: 'understand', to: 'budget', step: 0 },
      { from: 'understand', to: 'offer', step: 0 },
      { from: 'geo', to: 'zones', step: 0 },
      { from: 'offer', to: 'table', step: 0 },
      { from: 'understand', to: 'dense', step: 1 },
      { from: 'understand', to: 'sparse', step: 1 },
      { from: 'query', to: 'understand', step: 1 },
      { from: 'understand', to: 'filters', step: 1 },
      { from: 'dense', to: 'qdrant', step: 1 },
      { from: 'sparse', to: 'qdrant', step: 1 },
      { from: 'filters', to: 'qdrant', step: 1 },
      { from: 'qdrant', to: 'fuse', step: 1 },
      { from: 'fuse', to: 'rerank', step: 1 },
      { from: 'rerank', to: 'ranks', step: 1 },
      { from: 'reference', to: 'service', step: 2 },
      { from: 'service', to: 'trace', step: 2 },
      { from: 'service', to: 'evals', step: 2 },
      { from: 'evals', to: 'gate', step: 2 },
      { from: 'gate', to: 'release', step: 2, label: 'pass' },
      { from: 'gate', to: 'service', step: 2, dashed: true, over: true, label: 'stop: back to work' },
    ],
    proof: [
      { value: 'Gated', label: 'before release' },
      { value: 'Traced', label: 'on every model call' },
      { value: '5 ADRs', label: 'on retrieval and versioning' },
    ],
  },
  {
    name: 'Multi-Agent Orchestration',
    stack: ['Hermes A2A', 'Buzz', 'Agent Client Protocol'],
    status: 'Private repositories',
    steps: [
      {
        name: 'Join',
        lead: 'Agents are members, not a sidebar.',
        text: 'Two orchestrations sit in a shared channel. People can ask them things, and they can ask each other.',
        flow: [['people'], ['channel'], ['market', 'review']],
      },
      {
        name: 'Fan out',
        lead: 'One question, four researchers.',
        text: 'The market agent sends one subagent down each angle, then publishes a cited report that labels every claim.',
        flow: [['channel'], ['market'], ['a1', 'a2', 'a3', 'a4'], ['-The market agent gathers the findings and publishes', 'report']],
      },
      {
        name: 'Remember',
        lead: 'A shim keeps the conversation.',
        text: 'I wrote the Agent Client Protocol bridge. Each session maps to one Hermes context, so follow-up questions still make sense.',
        flow: [['channel'], ['shim'], ['hermes'], ['-Each session maps to its own context', 's1', 'c1'], ['-', 's2', 'c2']],
      },
    ],
    nodes: [
      { id: 'people', title: 'Teammates', sub: ['ask in the channel'], at: [[0, 165, 230, 100], null, null] },
      {
        id: 'channel',
        title: 'Buzz channel',
        sub: ['one shared workspace'],
        kind: 'accent',
        at: [[440, 135, 280, 160], [0, 160, 220, 110], [0, 60, 240, 110]],
      },
      {
        id: 'market',
        title: 'Market intelligence',
        sub: ['Sri Lankan food market'],
        at: [[940, 40, 260, 110], [330, 10, 260, 110], null],
      },
      {
        id: 'review',
        title: 'Customer reviews',
        sub: ['builds a knowledge base'],
        at: [[940, 280, 260, 110], null, null],
      },
      { id: 'a1', title: 'Restaurant industry', at: [null, [890, 20, 310, 70], null] },
      { id: 'a2', title: 'Consumer and social buzz', at: [null, [890, 127, 310, 70], null] },
      { id: 'a3', title: 'Delivery and foodtech', at: [null, [890, 234, 310, 70], null] },
      { id: 'a4', title: 'Cuisine trends', at: [null, [890, 341, 310, 70], null] },
      { id: 'report', title: 'Cited report', kind: 'report', at: [null, [290, 200, 340, 230], null] },
      {
        id: 'shim',
        title: 'ACP shim',
        sub: ['JSON-RPC over stdio'],
        kind: 'accent',
        at: [null, null, [470, 50, 260, 130]],
      },
      { id: 'hermes', title: 'Hermes', sub: ['agent platform'], at: [null, null, [960, 60, 240, 110]] },
      { id: 's1', title: 'Session A', at: [null, null, [300, 262, 200, 60]] },
      { id: 'c1', title: 'Context A', at: [null, null, [700, 262, 200, 60]] },
      { id: 's2', title: 'Session B', at: [null, null, [300, 350, 200, 60]] },
      { id: 'c2', title: 'Context B', at: [null, null, [700, 350, 200, 60]] },
    ],
    edges: [
      { from: 'people', to: 'channel', step: 0, both: true },
      { from: 'market', to: 'channel', step: 0, both: true },
      { from: 'review', to: 'channel', step: 0, both: true },
      { from: 'channel', to: 'market', step: 1 },
      { from: 'market', to: 'report', step: 1 },
      { from: 'report', to: 'channel', step: 1 },
      { from: 'market', to: 'a1', step: 1, both: true },
      { from: 'market', to: 'a2', step: 1, both: true },
      { from: 'market', to: 'a3', step: 1, both: true },
      { from: 'market', to: 'a4', step: 1, both: true },
      { from: 'channel', to: 'shim', step: 2, both: true },
      { from: 'shim', to: 'hermes', step: 2, both: true },
      { from: 's1', to: 'c1', step: 2, label: 'maps to' },
      { from: 's2', to: 'c2', step: 2, label: 'maps to' },
    ],
    proof: [
      { value: '2', label: 'orchestrations in one channel' },
      { value: '4', label: 'research angles, one subagent each' },
      { value: 'Every claim', label: 'labelled Confirmed or Buzz' },
    ],
  },
  {
    name: 'zeroClaw Infrastructure Agent',
    stack: ['Docker', 'Compose', 'Telegram', 'Bash'],
    status: 'Private repository',
    steps: [
      {
        name: 'Split',
        lead: 'Two agents, two levels of trust.',
        text: 'The one that watches all day cannot change anything. The one that can change things waits to be asked.',
        flow: [['monitor'], ['host'], ['-Kept apart. It changes the same host, once approved', 'executor']],
      },
      {
        name: 'Observe',
        lead: 'Read-only by construction.',
        text: 'The Monitor sees metrics over HTTP and containers through a read-only proxy. It has no shell and no SSH.',
        flow: [['host'], ['metrics', 'proxy'], ['monitor'], ['-Left out on purpose', 'ssh']],
      },
      {
        name: 'Approve',
        lead: 'By default, one action, one yes.',
        text: 'Problems go to a person on Telegram, who approves or denies. Wider access needs a maintenance window that a person opens and closes.',
        flow: [['monitor'], ['telegram'], ['operator'], ['executor'], ['action'], ['-Otherwise', 'denied']],
      },
    ],
    nodes: [
      {
        id: 'monitor',
        title: 'Monitor',
        sub: ['observes and proposes,', 'never remediates'],
        at: [[130, 30, 340, 170], [900, 140, 300, 150], [0, 120, 230, 120]],
      },
      { id: 'wall', title: '', kind: 'wall', at: [[599, 10, 2, 225], null, null] },
      {
        id: 'executor',
        title: 'Executor',
        sub: ['a tiny allowlist,', 'one approval per action'],
        kind: 'accent',
        at: [[730, 30, 340, 170], null, [760, 120, 240, 120]],
      },
      { id: 'host', title: 'Staging host', sub: ['containers and services'], at: [[130, 320, 940, 100], [0, 150, 270, 130], null] },
      { id: 'metrics', title: 'HTTP metrics', sub: ['numbers out'], at: [null, [440, 20, 290, 90], null] },
      { id: 'ssh', title: 'SSH', sub: ['left out on purpose'], kind: 'ghost', at: [null, [470, 170, 230, 90], null] },
      { id: 'proxy', title: 'Docker socket proxy', sub: ['read verbs only'], kind: 'accent', at: [null, [440, 320, 290, 90], null] },
      { id: 'telegram', title: 'Telegram', sub: ['pages a person'], at: [null, null, [290, 130, 180, 100]] },
      { id: 'operator', title: 'Operator', sub: ['approve or deny'], kind: 'accent', at: [null, null, [530, 130, 170, 100]] },
      { id: 'action', title: 'One action', at: [null, null, [1060, 145, 140, 70]] },
      { id: 'denied', title: 'Denied', sub: ['nothing runs'], kind: 'ghost', at: [null, null, [510, 330, 210, 80]] },
    ],
    edges: [
      { from: 'host', to: 'monitor', step: 0, label: 'reads only' },
      { from: 'executor', to: 'host', step: 0, label: 'changes, once approved' },
      { from: 'host', to: 'metrics', step: 1 },
      { from: 'host', to: 'proxy', step: 1 },
      { from: 'metrics', to: 'monitor', step: 1 },
      { from: 'proxy', to: 'monitor', step: 1 },
      { from: 'monitor', to: 'telegram', step: 2 },
      { from: 'telegram', to: 'operator', step: 2 },
      { from: 'operator', to: 'executor', step: 2 },
      { from: 'executor', to: 'action', step: 2 },
      { from: 'operator', to: 'denied', step: 2, dashed: true },
    ],
    proof: [
      { value: 'No SSH', label: 'and no shell for the Monitor' },
      { value: '1 approval', label: 'per action, by default' },
      { value: '7 ADRs', label: 'and a six-point go-live gate' },
    ],
  },
]
