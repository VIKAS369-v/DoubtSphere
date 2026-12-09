/**
 * Local AI-Style Answer Generator
 * Produces structured educational drafts purely from local templates and keyword rules.
 * No external API, LLM, or internet connection is used.
 */

import { classifyQuestion } from './classifier.js';

export const AI_DRAFT_DISCLAIMER =
  'AI-style draft — generated using local demonstration logic.';

const KNOWLEDGE_TEMPLATES = [
  {
    match: ['binary search tree', 'bst'],
    topicLabel: 'Binary Search Tree (BST)',
    introduction:
      'A Binary Search Tree (BST) is a hierarchical node-based data structure where each node holds a key, and every left descendant has a smaller key while every right descendant has a larger key.',
    steps: [
      'Start at the root node and compare the target value with the current node key.',
      'If the target is smaller, move to the left child; if larger, move to the right child.',
      'For insertion, continue descending until you reach an empty (null) child pointer and attach the new node there.',
      'For searching, stop as soon as the current node matches the key, or return not found if a null pointer is reached.',
    ],
    example:
      'Insert 15 into BST [10, 5, 20]: Compare 15 > 10 (go right to 20). Compare 15 < 20 (go left). Left of 20 is empty, so 15 becomes the left child of 20. Average time complexity: O(log n).',
    conclusion:
      'Because each comparison eliminates roughly half of the remaining tree in balanced BSTs, operations remain fast; keeping the tree balanced (e.g., AVL) prevents O(n) worst-case skew.',
  },
  {
    match: ['binary search'],
    topicLabel: 'Binary Search Algorithm',
    introduction:
      'Binary Search is an efficient divide-and-conquer searching algorithm that locates a target value inside a sorted array by repeatedly halving the search interval.',
    steps: [
      'Initialize two pointers: low = 0 and high = n - 1.',
      'Compute the middle index safely: mid = low + Math.floor((high - low) / 2).',
      'Compare arr[mid] with the target: if equal, return mid.',
      'If target < arr[mid], narrow to the left half (high = mid - 1); otherwise narrow to the right half (low = mid + 1).',
      'Repeat while low <= high. If the pointers cross, the target is not in the array.',
    ],
    example:
      'In sorted array [4, 9, 14, 21, 35, 48] searching for 21: mid=2 (14 < 21 -> low=3), next mid=4 (35 > 21 -> high=3), next mid=3 (21 == 21 -> found at index 3). Time complexity: O(log n).',
    conclusion:
      'Binary Search reduces search work from linear O(n) to logarithmic O(log n), provided the input collection is sorted beforehand.',
  },
  {
    match: ['stack'],
    topicLabel: 'Stack Data Structure (LIFO)',
    introduction:
      'A Stack is a linear data structure that follows the Last-In, First-Out (LIFO) principle, meaning the most recently added element is always removed first.',
    steps: [
      'push(item): Place a new element at the top of the stack (after checking for overflow in fixed-size arrays).',
      'pop(): Remove and return the top element (after checking if the stack is empty to prevent underflow).',
      'peek() / top(): Read the top element without removing it.',
      'isEmpty(): Verify whether the top pointer indicates zero elements.',
    ],
    example:
      'Browser Back button or Undo history: Pushing [Page1, Page2, Page3] and calling pop() returns Page3 first, then Page2. All core stack operations run in O(1) time.',
    conclusion:
      'Stacks are ideal whenever you need to reverse order, track nested function calls (call stack), or validate balanced parentheses.',
  },
  {
    match: ['linked list'],
    topicLabel: 'Linked List',
    introduction:
      'A Linked List is a linear collection of elements called nodes, where each node stores data and a reference (pointer) to the next node in sequence rather than using contiguous memory.',
    steps: [
      'Define a Node structure containing value and next pointer (plus prev for doubly linked lists).',
      'Maintain a head reference pointing to the first node (null when empty).',
      'To insert at the head, point the new node’s next to the current head and update head in O(1) time.',
      'To traverse or search, start at head and follow node.next until the target is found or null is reached.',
    ],
    example:
      'List: 10 -> 25 -> 40 -> null. Inserting 15 after 10 only updates two pointers (10.next = 15 and 15.next = 25) without shifting subsequent elements in memory.',
    conclusion:
      'Linked lists excel at dynamic insertions and deletions without resizing overhead, trading off O(1) random index access for flexible memory allocation.',
  },
  {
    match: ['queue', 'fifo'],
    topicLabel: 'Queue Data Structure (FIFO)',
    introduction:
      'A Queue is a linear data structure operating on the First-In, First-Out (FIFO) principle: elements enter at the rear and leave from the front.',
    steps: [
      'enqueue(x): Insert element x at the rear pointer.',
      'dequeue(): Remove and return the element at the front pointer.',
      'front(): Inspect the oldest element waiting in the queue.',
      'For array implementations, use modular arithmetic ((rear + 1) % capacity) for a Circular Queue so freed slots are reused.',
    ],
    example:
      'Print job spooling or Breadth-First Search (BFS): Tasks [Job1, Job2, Job3] execute strictly in arrival order: Job1 first, then Job2.',
    conclusion:
      'Queues preserve arrival fairness and are essential in scheduling, buffering, and level-order graph/tree traversals.',
  },
  {
    match: ['deadlock'],
    topicLabel: 'Deadlock in Operating Systems',
    introduction:
      'A deadlock occurs in concurrent systems when two or more processes wait indefinitely for resources held by one another, preventing any of them from proceeding.',
    steps: [
      'Check the four Coffman conditions: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
      'All four conditions must hold simultaneously for a deadlock to arise.',
      'Prevention breaks at least one condition (e.g., imposing a global resource ordering to eliminate Circular Wait).',
      'Avoidance (such as Banker’s Algorithm) checks whether granting a resource keeps the system in a safe state.',
    ],
    example:
      'Process P1 holds Mutex A and requests Mutex B, while Process P2 holds Mutex B and requests Mutex A. Neither can release its held lock, forming a cycle.',
    conclusion:
      'Understanding the four necessary conditions lets engineers design lock-ordering rules or timeouts that prevent deadlocks systematically.',
  },
  {
    match: ['normalization', '1nf', '2nf', '3nf', 'bcnf', 'sql'],
    topicLabel: 'Database Normalization',
    introduction:
      'Database normalization is the process of organizing relational tables to eliminate redundant data and prevent insertion, update, and deletion anomalies.',
    steps: [
      '1NF (First Normal Form): Ensure every column holds atomic (indivisible) values and each row is unique.',
      '2NF (Second Normal Form): Be in 1NF and remove partial dependencies where non-key attributes depend on only part of a composite primary key.',
      '3NF (Third Normal Form): Be in 2NF and remove transitive dependencies (non-key attributes depending on other non-key attributes).',
      'BCNF: Strengthen 3NF so every determinant is a candidate key.',
    ],
    example:
      'Instead of storing StudentName and DepartmentHOD inside an Enrollments table repeatedly, separate into Students(id, name, dept_id) and Departments(dept_id, hod_name).',
    conclusion:
      'Normalizing to 3NF/BCNF guarantees data integrity while foreign-key joins allow clean reconstruction of combined views.',
  },
  {
    match: ['derivative', 'chain rule', 'calculus', 'integral'],
    topicLabel: 'Calculus & Differentiation',
    introduction:
      'Differentiation measures the instantaneous rate of change of a function with respect to its input variable, while integration accumulates quantities across an interval.',
    steps: [
      'Identify the outer and inner functions if the expression is composite (e.g., f(g(x))).',
      'Apply the Power Rule d/dx(x^n) = n*x^(n-1) or standard derivative rules.',
      'For composite functions, apply the Chain Rule: d/dx[f(g(x))] = f\'(g(x)) * g\'(x).',
      'Simplify algebraic terms and verify units or boundary behavior.',
    ],
    example:
      'For y = (3x + 2)^4: Outer derivative is 4(3x + 2)^3, inner derivative is 3. Multiplying gives dy/dx = 12(3x + 2)^3.',
    conclusion:
      'Breaking expressions into elementary outer and inner layers turns complex derivatives into systematic mechanical steps.',
  },
  {
    match: ['matrix', 'eigenvalue', 'eigenvector'],
    topicLabel: 'Eigenvalues & Linear Algebra',
    introduction:
      'For a square matrix A, an eigenvector is a non-zero vector whose direction stays unchanged under the linear transformation A, scaled only by a scalar factor called its eigenvalue.',
    steps: [
      'Start with the defining equation A*v = lambda*v, which rearranges to (A - lambda*I)v = 0.',
      'For a non-zero vector v to exist, the determinant must equal zero: det(A - lambda*I) = 0.',
      'Solve this characteristic polynomial to find the eigenvalues (lambda).',
      'Substitute each eigenvalue back into (A - lambda*I)v = 0 to solve for its corresponding eigenvector.',
    ],
    example:
      'For diagonal matrix [[3, 0], [0, 5]], det([[3-L, 0], [0, 5-L]]) = (3-L)(5-L) = 0, giving eigenvalues 3 and 5 along the coordinate axes.',
    conclusion:
      'Eigenvalues reveal the principal scaling directions of transformations, powering PCA, vibration analysis, and PageRank.',
  },
  {
    match: ['kirchhoff', 'ohm', 'kvl', 'kcl', 'circuit'],
    topicLabel: 'Circuit Analysis (Ohm & Kirchhoff Laws)',
    introduction:
      'Circuit analysis relies on conservation of charge (KCL) and conservation of energy (KVL), combined with Ohm’s Law (V = I*R) to determine branch currents and node voltages.',
    steps: [
      'Label reference ground (0 V) and assign unknown node voltages or mesh currents.',
      'Apply Kirchhoff’s Current Law (KCL): the algebraic sum of currents entering any node equals zero.',
      'Apply Kirchhoff’s Voltage Law (KVL): the sum of potential rises and drops around any closed loop equals zero.',
      'Substitute V = I*R for resistors and solve the resulting linear equations.',
    ],
    example:
      'A 12V source across series resistors 2 Ohm and 4 Ohm has total R = 6 Ohm, current I = 12/6 = 2 A, and voltage drops of 4V and 8V (4 + 8 = 12V).',
    conclusion:
      'Systematic sign conventions around loops and nodes ensure accurate solutions for multi-source electrical networks.',
  },
  {
    match: ['logic gate', 'flip-flop', 'karnaugh', 'k-map', 'boolean'],
    topicLabel: 'Digital Logic Design',
    introduction:
      'Digital logic systems process binary states (0 and 1) using combinational logic gates and sequential memory elements like flip-flops.',
    steps: [
      'Write the truth table mapping all input combinations to the desired binary output.',
      'Extract the Sum-of-Products (SOP) expression or plot outputs onto a Karnaugh Map (K-Map).',
      'Group adjacent 1s in powers of two (1, 2, 4, 8) to simplify Boolean terms.',
      'Implement the minimized expression using basic gates (AND, OR, NOT) or universal NAND/NOR gates.',
    ],
    example:
      'An SR Flip-Flop stores 1 bit of state; switching to a D Flip-Flop eliminates the invalid S=1, R=1 input state by ensuring D feeds S and NOT-D feeds R.',
    conclusion:
      'Boolean minimization reduces gate count, propagation delay, and power usage in digital hardware.',
  },
  {
    match: ['recursion', 'merge sort', 'quick sort', 'dynamic programming'],
    topicLabel: 'Recursion & Divide-and-Conquer',
    introduction:
      'Recursion solves a problem by expressing it in terms of smaller instances of the same problem until reaching a simple base case.',
    steps: [
      'Define the Base Case: the smallest input where the answer is known immediately without further recursive calls.',
      'Define the Recursive Case: break the current input into smaller subproblems and call the function.',
      'Ensure every recursive call strictly progresses toward the base case to avoid infinite stack overflow.',
      'Combine subproblem results (or memoize overlapping subproblems for Dynamic Programming).',
    ],
    example:
      'Merge Sort splits an array in half until size 1 (base case), sorts each half recursively, and merges two sorted halves in O(n) -> overall O(n log n).',
    conclusion:
      'Always verify the base case first, then trust the recursive leap of faith for smaller subproblems.',
  },
];

/**
 * Generates a structured local AI-style educational draft for any student doubt.
 */
export function generateLocalAIDraft(title = '', description = '', subject = '', topic = '') {
  const combined = `${title} ${description}`.toLowerCase();
  const classification = classifyQuestion(title, description, subject);

  const effectiveSubject = subject || classification.subject;
  const effectiveTopic = topic || classification.topic;

  for (const template of KNOWLEDGE_TEMPLATES) {
    if (template.match.some((kw) => combined.includes(kw))) {
      return {
        topicLabel: template.topicLabel,
        subject: effectiveSubject,
        topic: effectiveTopic,
        introduction: template.introduction,
        steps: template.steps,
        example: template.example,
        conclusion: template.conclusion,
        formattedText: formatStructuredDraft(template),
        disclaimer: AI_DRAFT_DISCLAIMER,
      };
    }
  }

  // Smart structured fallback tailored to the classified subject & topic
  const fallback = {
    topicLabel: `${effectiveSubject} — ${effectiveTopic}`,
    introduction: `Your question relates to ${effectiveTopic} (${classification.subtopic}) within ${effectiveSubject}. To understand "${title.trim() || 'this concept'}" clearly, it helps to break the problem down into core definitions, underlying rules, and a concrete test case.`,
    steps: [
      `Identify the core principle in ${effectiveTopic}: clarify what inputs, constraints, or assumptions are given in the problem.`,
      `Break the mechanism into smaller parts rather than memorizing the final result—ask why each transition or rule holds.`,
      `Test your understanding with the smallest non-trivial example (edge cases like 0, 1, empty set, or boundary values).`,
      `Compare this concept with a related idea in ${classification.subtopic} to see when to choose one approach over another.`,
    ],
    example: `Study tip for "${title.trim() || effectiveTopic}": Write down a 3-line summary in your own words, then trace one small sample input step-by-step on paper to confirm where values change.`,
    conclusion: `Mastering ${effectiveTopic} comes from connecting the core intuition to worked examples. A mentor or faculty member can also review this local draft and add course-specific notes.`,
  };

  return {
    ...fallback,
    subject: effectiveSubject,
    topic: effectiveTopic,
    formattedText: formatStructuredDraft(fallback),
    disclaimer: AI_DRAFT_DISCLAIMER,
  };
}

export function formatStructuredDraft(draft) {
  const stepsText = (draft.steps || [])
    .map((step, idx) => `${idx + 1}. ${step}`)
    .join('\n');

  return [
    `### Introduction`,
    draft.introduction,
    ``,
    `### Step-by-Step Explanation`,
    stepsText,
    ``,
    `### Example`,
    draft.example,
    ``,
    `### Conclusion`,
    draft.conclusion,
  ].join('\n');
}
