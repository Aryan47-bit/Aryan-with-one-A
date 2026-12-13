export interface VcsCommit {
  id: string;
  parentId: string | null;
  message: string;
  timestamp: number;
  tree: Record<string, string>; // filename -> blobHash
}

export interface ToyVcsState {
  working: Record<string, string>;
  staged: Record<string, string>;
  blobs: Record<string, string>; // blobHash -> content
  commits: VcsCommit[];
  headCommitId: string | null;
  undoStack: Array<Record<string, string>>;
  redoStack: Array<Record<string, string>>;
}

export function fnv1aHash(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function initialToyVcs(): ToyVcsState {
  const initContent = "int main() {\n  return 0;\n}\n";
  const readmeContent = "# Toy Local VCS\nContent-addressed blobs via FNV-1a.\n";
  const h1 = fnv1aHash(initContent);
  const h2 = fnv1aHash(readmeContent);
  const blobs = { [h1]: initContent, [h2]: readmeContent };
  const commit: VcsCommit = {
    id: fnv1aHash(`init:${h1}:${h2}`),
    parentId: null,
    message: "Initial commit",
    timestamp: 1,
    tree: { "main.c": h1, "README.md": h2 },
  };
  return {
    working: { "main.c": initContent, "README.md": readmeContent },
    staged: { "main.c": h1, "README.md": h2 },
    blobs,
    commits: [commit],
    headCommitId: commit.id,
    undoStack: [],
    redoStack: [],
  };
}

export function editWorkingFile(
  state: ToyVcsState,
  filename: string,
  content: string,
): ToyVcsState {
  return {
    ...state,
    undoStack: [...state.undoStack, { ...state.working }].slice(-30),
    redoStack: [],
    working: { ...state.working, [filename]: content },
  };
}

export function undoWorking(state: ToyVcsState): ToyVcsState {
  if (state.undoStack.length === 0) return state;
  const prev = state.undoStack[state.undoStack.length - 1];
  return {
    ...state,
    working: prev,
    undoStack: state.undoStack.slice(0, -1),
    redoStack: [...state.redoStack, { ...state.working }],
  };
}

export function redoWorking(state: ToyVcsState): ToyVcsState {
  if (state.redoStack.length === 0) return state;
  const next = state.redoStack[state.redoStack.length - 1];
  return {
    ...state,
    working: next,
    undoStack: [...state.undoStack, { ...state.working }],
    redoStack: state.redoStack.slice(0, -1),
  };
}

export function stageAll(state: ToyVcsState): ToyVcsState {
  const blobs = { ...state.blobs };
  const staged: Record<string, string> = {};
  for (const [name, content] of Object.entries(state.working)) {
    const hash = fnv1aHash(content);
    if (blobs[hash] === undefined) {
      blobs[hash] = content;
    }
    staged[name] = hash;
  }
  return { ...state, blobs, staged };
}

export function commitStaged(state: ToyVcsState, message: string): ToyVcsState {
  const cleanMsg = message.trim() || "Update snapshot";
  const treeKey = Object.entries(state.staged)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join("|");
  const id = fnv1aHash(`${state.headCommitId ?? "root"}:${cleanMsg}:${treeKey}:${state.commits.length}`);
  const commit: VcsCommit = {
    id,
    parentId: state.headCommitId,
    message: cleanMsg,
    timestamp: state.commits.length + 1,
    tree: { ...state.staged },
  };
  return {
    ...state,
    commits: [...state.commits, commit],
    headCommitId: id,
  };
}

export function checkoutCommit(state: ToyVcsState, commitId: string): ToyVcsState {
  const commit = state.commits.find((c) => c.id === commitId);
  if (!commit) return state;
  const working: Record<string, string> = {};
  for (const [name, hash] of Object.entries(commit.tree)) {
    working[name] = state.blobs[hash] ?? "";
  }
  return {
    ...state,
    working,
    staged: { ...commit.tree },
    headCommitId: commit.id,
    undoStack: [],
    redoStack: [],
  };
}
