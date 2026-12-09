/**
 * Local Smart Topic Grouping & Duplicate Detection Engine
 * Works 100% offline using predefined rules, keyword weights, and Jaccard similarity.
 */

const CLASSIFICATION_RULES = [
  // Computer Science — Data Structures & Algorithms
  {
    subject: 'Computer Science',
    topic: 'Data Structures',
    subtopic: 'Trees',
    keywords: ['binary search tree', 'bst', 'avl', 'red-black', 'tree insertion', 'tree traversal', 'inorder', 'preorder', 'postorder', 'heap', 'trie'],
  },
  {
    subject: 'Computer Science',
    topic: 'Data Structures',
    subtopic: 'Searching Algorithms',
    keywords: ['binary search', 'linear search', 'interpolation search', 'search algorithm', 'sorted array search'],
  },
  {
    subject: 'Computer Science',
    topic: 'Data Structures',
    subtopic: 'Linear Data Structures',
    keywords: ['stack', 'queue', 'linked list', 'doubly linked', 'circular queue', 'lifo', 'fifo', 'deque', 'array'],
  },
  {
    subject: 'Computer Science',
    topic: 'Algorithms',
    subtopic: 'Sorting Algorithms',
    keywords: ['merge sort', 'quick sort', 'quicksort', 'bubble sort', 'insertion sort', 'selection sort', 'radix sort', 'sorting', 'time complexity'],
  },
  {
    subject: 'Computer Science',
    topic: 'Algorithms',
    subtopic: 'Graph & Dynamic Programming',
    keywords: ['dijkstra', 'bfs', 'dfs', 'graph', 'shortest path', 'dynamic programming', 'dp', 'knapsack', 'memoization', 'greedy', 'backtracking'],
  },
  {
    subject: 'Computer Science',
    topic: 'Operating Systems',
    subtopic: 'Process & Deadlock',
    keywords: ['deadlock', 'semaphore', 'mutex', 'cpu scheduling', 'round robin', 'paging', 'virtual memory', 'process', 'thread', 'operating system'],
  },
  {
    subject: 'Computer Science',
    topic: 'Database Systems',
    subtopic: 'SQL & Normalization',
    keywords: ['sql', 'normalization', '1nf', '2nf', '3nf', 'bcnf', 'join', 'foreign key', 'primary key', 'acid', 'transaction', 'dbms', 'index'],
  },

  // Programming
  {
    subject: 'Programming',
    topic: 'Python',
    subtopic: 'Core & Data Structures',
    keywords: ['python', 'list comprehension', 'decorator', 'generator', 'dictionary', 'tuple', 'gil', 'lambda'],
  },
  {
    subject: 'Programming',
    topic: 'JavaScript',
    subtopic: 'Async & Web Logic',
    keywords: ['javascript', 'promise', 'async', 'await', 'closure', 'event loop', 'hoisting', 'react', 'dom', 'hook', 'useeffect'],
  },
  {
    subject: 'Programming',
    topic: 'C & C++',
    subtopic: 'Pointers & Memory',
    keywords: ['pointer', 'malloc', 'calloc', 'c++', 'oop', 'polymorphism', 'inheritance', 'virtual function', 'segmentation fault', 'recursion'],
  },

  // Mathematics
  {
    subject: 'Mathematics',
    topic: 'Calculus',
    subtopic: 'Derivatives & Integrals',
    keywords: ['derivative', 'differentiation', 'integral', 'integration', 'chain rule', 'limit', 'continuity', 'calculus', 'taylor series'],
  },
  {
    subject: 'Mathematics',
    topic: 'Linear Algebra',
    subtopic: 'Matrices & Eigenvalues',
    keywords: ['matrix', 'matrices', 'eigenvalue', 'eigenvector', 'determinant', 'rank', 'vector space', 'linear transformation', 'gaussian'],
  },
  {
    subject: 'Mathematics',
    topic: 'Discrete Mathematics',
    subtopic: 'Probability & Logic',
    keywords: ['probability', 'bayes', 'permutation', 'combination', 'set theory', 'truth table', 'induction', 'discrete'],
  },

  // Physics
  {
    subject: 'Physics',
    topic: 'Mechanics',
    subtopic: 'Laws of Motion & Energy',
    keywords: ['newton', 'momentum', 'projectile', 'friction', 'torque', 'angular', 'kinetic energy', 'potential energy', 'kinematics'],
  },
  {
    subject: 'Physics',
    topic: 'Electromagnetism',
    subtopic: 'Fields & Waves',
    keywords: ['faraday', 'maxwell', 'magnetic field', 'electric field', 'gauss law', 'coulomb', 'refraction', 'interference', 'diffraction'],
  },
  {
    subject: 'Physics',
    topic: 'Thermodynamics',
    subtopic: 'Entropy & Heat',
    keywords: ['entropy', 'carnot', 'thermodynamics', 'enthalpy', 'heat engine', 'ideal gas', 'adiabatic', 'isothermal'],
  },

  // Chemistry
  {
    subject: 'Chemistry',
    topic: 'Organic Chemistry',
    subtopic: 'Reaction Mechanisms',
    keywords: ['sn1', 'sn2', 'alkane', 'alkene', 'benzene', 'isomer', 'functional group', 'organic', 'nucleophile', 'electrophile'],
  },
  {
    subject: 'Chemistry',
    topic: 'Physical Chemistry',
    subtopic: 'Equilibrium & Bonding',
    keywords: ['hybridization', 'covalent', 'ionic', 'ph', 'buffer', 'equilibrium', 'le chatelier', 'molarity', 'redox', 'electrochemistry'],
  },

  // Electronics
  {
    subject: 'Electronics',
    topic: 'Digital Logic',
    subtopic: 'Gates & Flip-Flops',
    keywords: ['logic gate', 'nand', 'nor', 'xor', 'flip-flop', 'k-map', 'karnaugh', 'multiplexer', 'boolean algebra', 'adder'],
  },
  {
    subject: 'Electronics',
    topic: 'Circuit Theory',
    subtopic: 'Laws & Semiconductors',
    keywords: ['ohm', 'kirchhoff', 'kvl', 'kcl', 'thevenin', 'diode', 'transistor', 'mosfet', 'bjt', 'op-amp', 'capacitor', 'resistor'],
  },
];

const STOP_WORDS = new Set([
  'the', 'is', 'in', 'at', 'of', 'on', 'and', 'or', 'to', 'a', 'an', 'how', 'does',
  'what', 'why', 'when', 'where', 'explain', 'work', 'works', 'can', 'you', 'me',
  'please', 'help', 'with', 'for', 'between', 'difference', 'about', 'it', 'this', 'that',
]);

export function tokenize(text = '') {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s+-]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

/**
 * Classifies a student question into Subject, Topic, and Subtopic using local rules.
 */
export function classifyQuestion(title = '', description = '', preferredSubject = '') {
  const combined = `${title} ${description}`.toLowerCase().trim();

  if (!combined) {
    return {
      subject: preferredSubject || 'Computer Science',
      topic: 'General Concepts',
      subtopic: 'Core Fundamentals',
      confidence: 0,
      matchedKeywords: [],
    };
  }

  let bestMatch = null;
  let bestScore = 0;

  for (const rule of CLASSIFICATION_RULES) {
    const matched = [];
    let score = 0;

    for (const kw of rule.keywords) {
      if (combined.includes(kw)) {
        matched.push(kw);
        // Multi-word phrases carry higher specificity weight (e.g. "binary search tree" > "binary search")
        const phraseWeight = kw.includes(' ') ? 3.5 : 1.5;
        const titleBoost = title.toLowerCase().includes(kw) ? 1.5 : 1;
        score += phraseWeight * titleBoost;
      }
    }

    if (preferredSubject && rule.subject === preferredSubject) {
      score += 0.6;
    }

    if (score > bestScore && matched.length > 0) {
      bestScore = score;
      bestMatch = {
        subject: rule.subject,
        topic: rule.topic,
        subtopic: rule.subtopic,
        confidence: Math.min(98, Math.round(58 + bestScore * 7)),
        matchedKeywords: matched,
      };
    }
  }

  if (bestMatch) {
    return bestMatch;
  }

  const fallbackTopics = {
    'Computer Science': { topic: 'Data Structures', subtopic: 'Problem Solving' },
    Mathematics: { topic: 'Calculus', subtopic: 'Analytical Methods' },
    Physics: { topic: 'Mechanics', subtopic: 'Core Principles' },
    Chemistry: { topic: 'Physical Chemistry', subtopic: 'Chemical Principles' },
    Electronics: { topic: 'Circuit Theory', subtopic: 'Circuit Analysis' },
    Programming: { topic: 'JavaScript', subtopic: 'Language Fundamentals' },
    Other: { topic: 'Study Skills', subtopic: 'General Academic' },
  };

  const chosenSubject = preferredSubject || 'Other';
  const fallback = fallbackTopics[chosenSubject] || fallbackTopics.Other;

  return {
    subject: chosenSubject,
    topic: fallback.topic,
    subtopic: fallback.subtopic,
    confidence: 45,
    matchedKeywords: [],
  };
}

/**
 * Finds similar or potential duplicate doubts using keyword & Jaccard similarity.
 */
export function findSimilarDoubts(title = '', description = '', doubts = [], excludeId = null, limit = 4) {
  const inputTokens = new Set(tokenize(`${title} ${description}`));
  if (inputTokens.size === 0) return [];

  const classification = classifyQuestion(title, description);
  const scored = [];

  for (const doubt of doubts) {
    if (excludeId && doubt.id === excludeId) continue;

    const doubtTokens = new Set(tokenize(`${doubt.title} ${doubt.description} ${doubt.topic} ${doubt.subtopic || ''}`));
    if (doubtTokens.size === 0) continue;

    let intersection = 0;
    inputTokens.forEach((token) => {
      if (doubtTokens.has(token)) intersection += 1;
    });

    const union = new Set([...inputTokens, ...doubtTokens]).size;
    let jaccard = union > 0 ? intersection / union : 0;

    // Boost if same classified topic
    if (doubt.topic === classification.topic) jaccard += 0.14;
    if (doubt.subtopic && doubt.subtopic === classification.subtopic) jaccard += 0.12;

    const similarity = Math.min(96, Math.round(jaccard * 100));
    if (similarity >= 18 || intersection >= 2) {
      scored.push({
        doubt,
        similarity,
        sharedTokens: intersection,
      });
    }
  }

  return scored
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
}
