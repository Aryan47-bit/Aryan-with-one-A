type Entry = {
  title: string;
  body: string;
  source?: string;
  verifiedAt?: string;
  status?: string;
  reviewRequired?: boolean;
};
export const projects: (Entry & {
  slug: string;
  stack: string;
  role: string;
  problem: string;
  evidence: string;
  discussion: string;
})[] = [
  {
    slug: "pystl",
    title: "pystl",
    stack: "Python / C++20 / nanobind / OpenMP",
    role: "Developer",
    problem: "How much overhead can you remove from a Python lookup loop?",
    body: "I built Python bindings for int32 vectors, ordered maps and flat hash maps. Zero-copy NumPy views share storage. Bulk operations release the GIL and include parallel radix sort.",
    evidence:
      "README benchmarks for 100k batched hash lookups show about 14.2× speedup. Memory measurements cover 500k pairs.",
    discussion:
      "Scalar calls still pay for crossing the language boundary. Next I’d measure the batch size where the benefit starts.",
    source: "Aryan47-bit/pystl",
  },
  {
    slug: "freshgate",
    title: "FreshGate",
    stack: "Python / FastAPI / Tavily / Bifrost / MongoDB",
    role: "Co-developer",
    problem: "Was a claim wrong when written, or did the facts change?",
    body: "Our team built time-sensitive verification with evidence retrieval and an OpenAI-compatible gateway. Configurable policies drive scheduled rechecks and email reports.",
    evidence:
      "MongoDB stores runs for replay. The team earned third place in the Tavily track.",
    discussion:
      "Frequent checks cost more retrieval calls. I’d compare schedules by how long stale claims go undetected.",
    source: "Aarush-300/FreshGate",
  },
  {
    slug: "fog-wearable",
    title: "Freezing of gait",
    stack: "Temporal CNN / INT8 / ESP32",
    role: "Project lead",
    problem:
      "Can a Parkinson’s research wearable detect freezing of gait on a microcontroller?",
    body: "I led development of a 1,669-parameter temporal CNN using accelerometer data and patient-level splits. The 9 KB quantized model runs on ESP32 with smoothing and hysteresis before haptic cues.",
    evidence:
      "Résumé reports 7.5–8.5 ms inference, about 70% event recall and fewer than 30 false alarms per hour on the evaluation dataset. Hackathon prototype without clinical validation.",
    discussion:
      "Filtering can delay a cue. I’d measure the delay alongside false alarms for each participant.",
    source: "Aryan47-bit/Parkinsons-FoG-Detection",
    reviewRequired: true,
  },
  {
    slug: "raunak",
    title: "Raunak ’26",
    role: "Web developer",
    stack: "Web / Animation",
    problem:
      "How can visitors find festival information and register in one place?",
    body: "I built and deployed the official website for Octave’s MSIT Diwali festival and charity fundraiser, pairing animated visuals with registration and event information.",
    evidence: "The public repository documents the festival site.",
    discussion:
      "Animation competes for attention on small screens. I’d test how quickly visitors can reach registration.",
    source: "Aryan47-bit/Raunak-Website",
  },
  {
    slug: "local-vcs",
    title: "Local version control",
    role: "Developer",
    stack: "C / C++17 / CMake",
    problem:
      "How can a CLI preserve file history without duplicating unchanged contents?",
    body: "I built a Git-inspired local store with content hashes, linked commits and multi-file checkout.",
    evidence: "The project uses linked-list stacks in C for undo and redo.",
    discussion:
      "Deduplication makes integrity checks important. I’d test recovery after interrupted checkouts.",
    source: "Aryan47-bit/Local-Version-Control-System",
    reviewRequired: true,
  },
  {
    slug: "neural-network",
    title: "Neural network from scratch",
    role: "Developer",
    stack: "Python / NumPy",
    problem: "What happens inside a digit classifier during training?",
    body: "I implemented a 784–128–10 network for MNIST with ReLU, softmax and vectorized backpropagation.",
    evidence:
      "Résumé reports roughly 92% training and test accuracy. Evaluation details await review.",
    discussion:
      "A single score hides class-specific errors. I’d inspect the confusion matrix and misclassified digits.",
    source: "Aryan47-bit/Neural-Network-from-Numpy",
    reviewRequired: true,
  },
];
export const bio =
  "I’m Aryan Singh, a computer science student building software across systems, AI and the web. Outside code, I work with music, design and video.";
export const education =
  "B.Tech in Computer Science and Engineering at Maharaja Surajmal Institute of Technology (GGSIPU), August 2025 to May 2029 (expected). CGPA 9.3/10 as reported on my résumé. Coursework includes data structures and algorithms, object-oriented programming, discrete mathematics and digital logic.";
export const sections: Record<string, string[][]> = {
  Skills: [
    ["Languages", "C++, C, Python, JavaScript"],
    ["Web & backend", "FastAPI, MongoDB, Tavily, Bifrost, HTML, CSS"],
    ["Libraries", "nanobind, OpenMP, NumPy, PyTorch, Pandas, Matplotlib"],
    ["Tools", "Git, GitHub, CMake, Linux, Vercel"],
    [
      "Creative",
      "Adobe Premiere Pro, Sony Vegas Pro, After Effects, Canva, Photoshop",
    ],
  ],
  Achievements: [
    [
      "01 / Pedal Playground ’25",
      "First at NSUT among 10+ teams. I designed a distortion guitar pedal schematic from scratch.",
    ],
    [
      "02 / Roboforge 2026",
      "Second in hardware for the gait wearable at an event with 100+ teams.",
    ],
    [
      "03 / Global AI Hackathon",
      "Third in the Tavily track for FreshGate. Geek Room hosted 1,000+ participants across the event. We presented live on YouTube.",
    ],
    [
      "100+ / LeetCode",
      "Data structures and algorithms problems solved in C++ at the time of my résumé.",
    ],
  ],
  Experience: [
    [
      "2026 — Present · Departmental head",
      "Student leadership in design at eCell MSIT, events at Octave MSIT and videography at LOOM MSIT. Built and deployed Raunak ’26.",
    ],
    [
      "2022 — Present · Freelance video editor",
      "Client videos, montages and branding work in Premiere Pro, Vegas Pro and After Effects.",
    ],
    [
      "2024 — 2025 · Head boy",
      "Led the student council and coordinated events at Bal Bhavan Public School.",
    ],
  ],
};
export const links = {
  GitHub: "https://github.com/Aryan47-bit",
  LinkedIn: "https://www.linkedin.com/in/aryan-withonea/",
  X: "https://x.com/AryanWithOneA",
  LeetCode: "https://leetcode.com/u/AryanSingh2007/",
};
