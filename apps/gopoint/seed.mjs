// GoPoint Lightbase seeder — idempotent, honest (--dry-run supported). BismiLLAH.
// Seeds: all unified collections, the owner admin (scrypt), 2 tracks, 4 minicourses
// (2 free + 2 paid 2500/5000 NGN) each with mindmap (6-8 nodes + connections),
// keynoteContent sections, 8-12 flashcards, learningObjectives, categories + tags.
import { randomUUID } from 'node:crypto';
import { hashPassword } from 'birrstack-server/dist/auth/password.js';
import { Lightbase } from 'birrstack-server';

const PREFIX = 'GOPOINT';
const baseUrl = process.env[`${PREFIX}_LIGHTBASE_BASE_URL`] ?? process.env.FLEET_LIGHTBASE_BASE_URL
  ?? 'https://beta--lightbase-serve-betalight--skbggd426pg6.code.run';
const projectId = process.env[`${PREFIX}_LIGHTBASE_PROJECT_ID`] ?? 'gopoint-beta';
const apiKey = process.env[`${PREFIX}_LIGHTBASE_API_KEY`] ?? '';

const DRY = process.argv.includes('--dry-run');
if (!apiKey && !DRY) {
  console.error('GOPOINT_LIGHTBASE_API_KEY is required (no values printed).');
  process.exit(1);
}
const lb = DRY ? null : new Lightbase({ baseUrl, projectId, apiKey, allowPrivate: false });

const nowIso = () => new Date().toISOString();
const uid = () => randomUUID();
const slugify = (s) => String(s).toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

const SCHEMAS = [
  ['users', { email: 'email', name: 'string', passwordHash: 'string', role: 'string', emailVerified: 'boolean', streak: 'number', lastStudyDate: 'datetime', loginAttempts: 'number', lockedUntil: 'datetime' }],
  ['sessions', { sessionId: 'string', userId: 'string', expiresAt: 'datetime', revoked: 'boolean' }],
  ['otps', { email: 'email', code: 'string', reason: 'string', expiresAt: 'datetime', consumed: 'boolean' }],
  ['streaks', { user_id: 'string', userId: 'string', currentStreak: 'number', longestStreak: 'number', lastActivityDate: 'datetime', freezesAvailable: 'number' }],
  ['minicourses', { slug: 'string', title: 'string', description: 'text', duration: 'number', price: 'number', category: 'string', tags: 'json', difficulty: 'string', status: 'string', trackIds: 'json', learningObjectives: 'json', mindmap: 'json', keynoteContent: 'json', flashcards: 'json', enrollmentCount: 'number' }],
  ['tracks', { code: 'string', title: 'string', description: 'text', category: 'string', level: 'string', minicourseIds: 'json', createdBy: 'string' }],
  ['transactions', { userId: 'string', reference: 'string', amount: 'number', currency: 'string', paymentMethod: 'string', status: 'string', minicourseIds: 'json' }],
  ['user_minicourses', { user_id: 'string', userId: 'string', minicourseId: 'string', amount: 'number', paymentMethod: 'string', transactionReference: 'string' }],
  ['user_progress', { user_id: 'string', userId: 'string', minicourseId: 'string', viewedNodes: 'json', flashcardsStudied: 'json', flashcardSchedule: 'json', bookmarks: 'json', notes: 'json', totalTimeSpent: 'number', completedAt: 'datetime', lastAccessedAt: 'datetime' }],
  ['flashcards', { user_id: 'string', userId: 'string', minicourseId: 'string', nodeId: 'string', question: 'string', answer: 'string', hint: 'string', interval: 'number', repetition: 'number', easeFactor: 'number', nextReviewDate: 'datetime', status: 'string', lastReviewedAt: 'datetime' }],
  ['bookmarks', { user_id: 'string', userId: 'string', minicourseId: 'string', nodeId: 'string' }],
  ['notes', { user_id: 'string', userId: 'string', minicourseId: 'string', nodeId: 'string', content: 'text' }],
  ['categories', { name: 'string', slug: 'string' }],
  ['tags', { name: 'string', slug: 'string' }],
  ['email_log', { to: 'email', subject: 'string', template: 'string', status: 'string', error: 'string' }],
];

// ── course content builders (mindmap 6-8 nodes + connections, keynote sections, 8-12 flashcards) ──

function courseNumberSense() {
  const nodes = [
    ['n1', 'Counting & Place Value', 'Numbers are built from digits whose position decides their value: ones, tens, hundreds. Mastering place value makes every later operation easier because you always know what each digit is worth.', 80, 60],
    ['n2', 'Addition Strategies', 'Add by place value: combine ones with ones, tens with tens, then carry. Friendly pairs that make ten (7+3, 8+2) turn long sums into quick mental wins.', 240, 60],
    ['n3', 'Subtraction & Regrouping', 'Subtract smallest place first; when a digit is too small, regroup one ten into ten ones. Check every difference by adding it back to the subtracted number.', 400, 60],
    ['n4', 'Multiplication as Groups', 'Multiplication is fast adding of equal groups. Think 6 × 4 as six fours; break hard facts into easy ones you know (6×4 = 5×4 + 1×4).', 80, 220],
    ['n5', 'Division & Fair Sharing', 'Division splits a total into equal groups or asks how many groups fit. Multiplication and division undo each other, so fact families keep you safe.', 240, 220],
    ['n6', 'Fractions as Parts', 'A fraction names equal parts of a whole: the bottom tells how many parts, the top tells how many you took. Equivalent fractions stretch the same amount onto finer parts.', 400, 220],
    ['n7', 'Decimals & Money', 'Decimals extend place value past one: tenths, hundredths. Money is the everyday decimal — 250 kobo is ₦2.50 — so line up the point before adding.', 160, 380],
    ['n8', 'Word Problems', 'Read twice, name the question, choose the operation, estimate first, then solve and check for reasonableness. Number sense is the habit of asking "does this answer make sense?"', 320, 380],
  ].map(([id, label, content, x, y]) => ({ id, label, content, x, y }));
  const connections = [
    { from: 'n1', to: 'n2' }, { from: 'n2', to: 'n3' }, { from: 'n1', to: 'n4' },
    { from: 'n4', to: 'n5' }, { from: 'n3', to: 'n6' }, { from: 'n6', to: 'n7' },
    { from: 'n5', to: 'n8' }, { from: 'n7', to: 'n8' },
  ];
  const flashcards = [
    ['n1', 'What does the digit 7 mean in 735?', '7 hundreds — its position gives it the value 700.', 'Position decides value.'],
    ['n1', 'Which digit is in the tens place in 4,082?', '8 — the tens place is the second digit from the right.', 'Read from the right.'],
    ['n2', 'What is 48 + 37 using place value?', '48 + 37 = (40+30) + (8+7) = 70 + 15 = 85.', 'Split into tens and ones.'],
    ['n2', 'Which friendly pair helps in 9 + 6?', '9 + 1 + 5 — make ten first, then add the rest.', 'Make ten.'],
    ['n3', 'How do you regroup in 52 − 27?', '52 becomes 40 + 12; 12 − 7 = 5 and 40 − 20 = 20, so 25.', 'Borrow one ten.'],
    ['n4', 'What is 6 × 4 as repeated addition?', '4 + 4 + 4 + 4 + 4 + 4 = 24.', 'Six fours.'],
    ['n4', 'Use 5×4 to find 6×4.', '6×4 = 5×4 + 4 = 20 + 4 = 24.', 'One more group.'],
    ['n5', 'What does 20 ÷ 4 ask?', 'How many groups of 4 fit into 20 — the answer is 5.', 'Fair sharing.'],
    ['n6', 'What does the 3 in 3/5 tell you?', 'You took 3 of the 5 equal parts of the whole.', 'Top = taken, bottom = total parts.'],
    ['n7', 'How many naira is 450 kobo?', '₦4.50 — 100 kobo make one naira.', 'Money is decimal place value.'],
  ].map(([conceptId, question, answer, hint], i) => ({ id: `fns-card-${i + 1}`, conceptId, question, answer, hint }));
  return {
    title: 'Foundations of Number Sense',
    description: 'Build unshakeable arithmetic confidence: place value, the four operations, fractions, decimals, and a reliable method for word problems — the free starting track for every GoPoint learner.',
    duration: 45,
    price: 0,
    category: 'Mathematics',
    tags: ['mathematics', 'numbers', 'arithmetic'],
    difficulty: 'beginner',
    learningObjectives: [
      'Explain place value up to thousands and use it to read any number',
      'Add and subtract with regrouping using place-value strategies',
      'Model multiplication and division as groups and fair sharing',
      'Compare and operate on simple fractions and money decimals',
      'Solve word problems with an estimate-first, check-after method',
    ],
    mindmap: { nodes, connections },
    keynoteContent: {
      sections: nodes.map((n, i) => ({
        id: `sec-${i + 1}`,
        heading: n.label,
        level: i === 0 ? 1 : 2,
        content: n.content,
      })),
    },
    flashcards,
  };
}

function courseAlgebra() {
  const nodes = [
    ['n1', 'The Idea of a Variable', 'A variable is a box for an unknown number. Letters like x let us write patterns once and reuse them for every value.', 80, 60],
    ['n2', 'Expressions & Order of Operations', 'An expression combines numbers and variables with operations. BODMAS/PEMDAS fixes the order: brackets, orders, division/multiplication, then addition/subtraction.', 240, 60],
    ['n3', 'Solving One-Step Equations', 'An equation is a balanced scale — whatever you do to one side, do to the other. Undo addition with subtraction, undo multiplication with division.', 400, 60],
    ['n4', 'Two-Step Equations', 'Undo in reverse order: first undo adding/subtracting, then undo multiplying/dividing. 3x + 5 = 20 becomes 3x = 15, then x = 5.', 80, 220],
    ['n5', 'Like Terms & Simplifying', 'Only like terms combine: 3x + 2x = 5x, but 3x + 2y stays apart. Simplify before you solve — clean expressions reveal the path.', 240, 220],
    ['n6', 'Linear Graphs', 'y = mx + c draws a straight line: c is where it crosses the y-axis, m is the steepness (rise over run). Every one-step rate is secretly a line.', 400, 220],
    ['n7', 'Real-World Modeling', 'Translate stories into equations: "₦500 plus ₦200 per hour" becomes C = 500 + 200h. Define the variable, write the relation, solve, and answer the actual question.', 160, 380],
  ].map(([id, label, content, x, y]) => ({ id, label, content, x, y }));
  const connections = [
    { from: 'n1', to: 'n2' }, { from: 'n2', to: 'n3' }, { from: 'n3', to: 'n4' },
    { from: 'n2', to: 'n5' }, { from: 'n4', to: 'n6' }, { from: 'n5', to: 'n6' }, { from: 'n6', to: 'n7' },
  ];
  const flashcards = [
    ['n1', 'What is a variable?', 'A symbol (usually a letter) standing for an unknown or changing number.', 'A box for a number.'],
    ['n2', 'Evaluate 2x + 3 when x = 4.', '2(4) + 3 = 8 + 3 = 11.', 'Substitute first.'],
    ['n2', 'What comes first in 3 + 4 × 2?', 'Multiplication: 3 + 8 = 11.', 'BODMAS.'],
    ['n3', 'Solve x + 7 = 12.', 'Subtract 7 from both sides: x = 5.', 'Balanced scale.'],
    ['n3', 'Solve 5x = 45.', 'Divide both sides by 5: x = 9.', 'Undo multiplication.'],
    ['n4', 'Solve 3x + 5 = 20.', '3x = 15, so x = 5.', 'Undo +5 first, then ×3.'],
    ['n5', 'Simplify 4a + 3b − a + 2b.', '4a − a + 3b + 2b = 3a + 5b.', 'Only like terms combine.'],
    ['n6', 'In y = 2x + 1, where does the line cross the y-axis?', 'At (0, 1) — the constant c is the y-intercept.', 'Set x = 0.'],
  ].map(([conceptId, question, answer, hint], i) => ({ id: `alg-card-${i + 1}`, conceptId, question, answer, hint }));
  return {
    title: 'Algebra Essentials',
    description: 'From variables to linear graphs: a compact, example-driven path through expressions, equations, simplifying, and modeling real costs — the paid deepening of the MTS101 mathematics track.',
    duration: 60,
    price: 2500,
    category: 'Mathematics',
    tags: ['mathematics', 'algebra', 'equations'],
    difficulty: 'intermediate',
    learningObjectives: [
      'Use variables to express unknown quantities and patterns',
      'Evaluate expressions correctly with order of operations',
      'Solve one- and two-step linear equations with balance reasoning',
      'Simplify expressions by combining like terms',
      'Model real situations as linear equations and graphs',
    ],
    mindmap: { nodes, connections },
    keynoteContent: {
      sections: nodes.map((n, i) => ({
        id: `sec-${i + 1}`,
        heading: n.label,
        level: i === 0 ? 1 : 2,
        content: n.content,
      })),
    },
    flashcards,
  };
}

function courseComputerBasics() {
  const nodes = [
    ['n1', 'What Is a Computer?', 'A computer takes input, processes it with instructions, stores data, and produces output. Phone, laptop, ATM, smartwatch — same four functions, different sizes.', 80, 60],
    ['n2', 'Hardware: The Parts You Touch', 'CPU thinks, RAM holds what is open now, storage (SSD/HDD) keeps files forever, and devices like keyboard, screen, and printer are input/output.', 240, 60],
    ['n3', 'Software & the Operating System', 'Software is instructions. The operating system (Windows, Android, Linux) manages hardware, runs apps, and keeps files organized in folders.', 400, 60],
    ['n4', 'Files, Folders & Storage', 'A file is a named container for data; folders group files. Good names and tidy folders save hours — and backups keep them safe when devices fail.', 80, 220],
    ['n5', 'Networks & the Internet', 'Networks connect computers; the internet connects networks worldwide. Data travels in packets across routers to servers, guided by addresses (IP, DNS names).', 240, 220],
    ['n6', 'Staying Safe Online', 'Strong unique passwords, two-factor authentication, and healthy suspicion of links and attachments stop most attacks. If it presses urgency, pause and verify.', 400, 220],
    ['n7', 'Productivity Tools', 'Documents, spreadsheets, and presentations each have a job: words, numbers, and telling the story. Learn the core 20% of each and you can produce real work.', 160, 380],
    ['n8', 'Digital Citizenship', 'Your footprint is searchable and semi-permanent: communicate respectfully, verify before sharing, and respect copyright and privacy — online conduct is real conduct.', 320, 380],
  ].map(([id, label, content, x, y]) => ({ id, label, content, x, y }));
  const connections = [
    { from: 'n1', to: 'n2' }, { from: 'n1', to: 'n3' }, { from: 'n2', to: 'n4' },
    { from: 'n3', to: 'n4' }, { from: 'n4', to: 'n5' }, { from: 'n5', to: 'n6' },
    { from: 'n3', to: 'n7' }, { from: 'n6', to: 'n8' }, { from: 'n7', to: 'n8' },
  ];
  const flashcards = [
    ['n1', 'Name the four basic functions of every computer.', 'Input, processing, storage, output.', 'I-P-S-O.'],
    ['n2', 'Which part does the "thinking"?', 'The CPU (central processing unit).', 'The chip.'],
    ['n2', 'Difference between RAM and storage?', 'RAM is fast temporary working memory; storage keeps files permanently.', 'Open tab vs saved file.'],
    ['n3', 'What does an operating system do?', 'Manages hardware, runs applications, and organizes files.', 'The manager.'],
    ['n4', 'What is a folder for?', 'Grouping related files so they are findable.', 'A container.'],
    ['n5', 'What is DNS?', 'The service that translates names like gopoint.net into IP addresses computers use.', 'Phonebook of the internet.'],
    ['n5', 'What is a data packet?', 'A small chunk of data with addressing, sent across networks and reassembled at the destination.', 'Envelope analogy.'],
    ['n6', 'What makes a password strong?', 'Long, unique, mixing letters/numbers/symbols — and never reused.', 'Length beats complexity.'],
    ['n6', 'What is two-factor authentication?', 'A second proof (code/app/key) beyond the password, so a stolen password alone is not enough.', 'Something you have.'],
    ['n7', 'Which tool is best for a budget with totals?', 'A spreadsheet — it computes sums and updates them automatically.', 'Rows and columns.'],
    ['n8', 'Why think before posting?', 'Digital content is searchable and persistent — it shapes how others see you.', 'The internet forgets nothing.'],
    ['n4', 'Why back up files?', 'Devices fail and files get deleted; a second copy elsewhere restores your work.', 'One copy = none.'],
  ].map(([conceptId, question, answer, hint], i) => ({ id: `cb-card-${i + 1}`, conceptId, question, answer, hint }));
  return {
    title: 'Computer Basics & Digital Literacy',
    description: 'Your confident first mile in computing: hardware, software, files, networks, safety, and the everyday productivity tools — free in the CTS101 computing track.',
    duration: 50,
    price: 0,
    category: 'Computing',
    tags: ['computing', 'digital-literacy', 'basics'],
    difficulty: 'beginner',
    learningObjectives: [
      'Describe the input–process–storage–output model of a computer',
      'Identify core hardware parts and the role of the operating system',
      'Organize files and folders with a safe backup habit',
      'Explain how networks and the internet move data',
      'Apply password, 2FA, and phishing-awareness safety habits',
      'Use documents, spreadsheets, and presentations for real tasks',
    ],
    mindmap: { nodes, connections },
    keynoteContent: {
      sections: nodes.map((n, i) => ({
        id: `sec-${i + 1}`,
        heading: n.label,
        level: i === 0 ? 1 : 2,
        content: n.content,
      })),
    },
    flashcards,
  };
}

function courseProgrammingLogic() {
  const nodes = [
    ['n1', 'Algorithms: Recipes for Machines', 'An algorithm is a finite list of clear steps that solves a problem. If a human can follow it without asking questions, a computer can run it.', 80, 60],
    ['n2', 'Variables & Data Types', 'Programs remember values in variables. Numbers, text (strings), true/false (booleans), and lists each behave differently — pick the right type on purpose.', 240, 60],
    ['n3', 'Sequence & Input/Output', 'Statements run top to bottom. Input reads from the user, output writes results — the smallest complete program is read, compute, print.', 400, 60],
    ['n4', 'Decisions (if / else)', 'Branching lets a program choose: if the condition is true take one path, else take another. Conditions are boolean expressions, so comparison rules matter.', 80, 220],
    ['n5', 'Loops (repetition)', 'Loops repeat work: while repeats while a condition holds, for repeats over a range or collection. Every loop needs an ending — that is where bugs hide.', 240, 220],
    ['n6', 'Functions', 'A function wraps steps under a name, takes inputs (parameters), and returns output. Functions make logic reusable, testable, and readable.', 400, 220],
    ['n7', 'Debugging Mindset', 'Read the error, reproduce the bug, shrink the case, inspect values, fix, and re-run. Debugging is most of programming — and it is a learnable discipline.', 160, 380],
  ].map(([id, label, content, x, y]) => ({ id, label, content, x, y }));
  const connections = [
    { from: 'n1', to: 'n2' }, { from: 'n2', to: 'n3' }, { from: 'n3', to: 'n4' },
    { from: 'n4', to: 'n5' }, { from: 'n5', to: 'n6' }, { from: 'n2', to: 'n6' }, { from: 'n6', to: 'n7' },
  ];
  const flashcards = [
    ['n1', 'What is an algorithm?', 'A finite sequence of unambiguous steps that solves a problem.', 'A recipe.'],
    ['n2', 'Which type holds "true" or "false"?', 'A boolean.', 'Two states.'],
    ['n2', 'Which type holds a list of values?', 'An array/list.', 'Ordered collection.'],
    ['n3', 'What order do plain statements run in?', 'Top to bottom — sequence.', 'Like reading.'],
    ['n4', 'What does an if statement need?', 'A boolean condition — true takes the branch.', 'A question with yes/no.'],
    ['n4', 'Is 5 > 3 && 2 > 4 true or false?', 'False — AND requires both sides true.', '&& is strict.'],
    ['n5', 'When do you use a while loop?', 'When you repeat until a condition changes and you cannot know the count in advance.', 'Unknown count.'],
    ['n5', 'What is an infinite loop?', 'A loop whose ending condition never becomes true.', 'Missing exit.'],
    ['n6', 'Why write functions?', 'Name a reusable step, test it once, and call it everywhere.', 'Package logic.'],
    ['n7', 'First move when code errors?', 'Read the error message and the line it points to.', 'The error is a clue.'],
  ].map(([conceptId, question, answer, hint], i) => ({ id: `pl-card-${i + 1}`, conceptId, question, answer, hint }));
  return {
    title: 'Introduction to Programming Logic',
    description: 'Think like a programmer before any language syntax: algorithms, variables, decisions, loops, functions, and a real debugging mindset — the paid capstone of the CTS101 computing track.',
    duration: 75,
    price: 5000,
    category: 'Computing',
    tags: ['computing', 'programming', 'logic'],
    difficulty: 'intermediate',
    learningObjectives: [
      'Write clear step-by-step algorithms for everyday tasks',
      'Choose correct data types and store values in variables',
      'Control program flow with if/else decisions and boolean logic',
      'Automate repetition with while and for loops',
      'Package logic into reusable functions',
      'Debug systematically: reproduce, shrink, inspect, fix',
    ],
    mindmap: { nodes, connections },
    keynoteContent: {
      sections: nodes.map((n, i) => ({
        id: `sec-${i + 1}`,
        heading: n.label,
        level: i === 0 ? 1 : 2,
        content: n.content,
      })),
    },
    flashcards,
  };
}

const seedDoc = (col, doc) => ({ col, doc: { uid: uid(), createdAt: nowIso(), updatedAt: nowIso(), ...doc } });

function buildSeed() {
  const docs = [];
  const d = (col, doc) => docs.push(seedDoc(col, doc));

  // owner admin (owner directive — scrypt hash resolved below; role admin per spec)
  d('users', {
    email: 'withridwanullah@gmail.com',
    name: 'Withridwanullah',
    passwordHash: '__SCRYPT_ADMIN__',
    role: 'admin',
    emailVerified: true,
    streak: 0,
    lastStudyDate: null,
    loginAttempts: 0,
    lockedUntil: null,
  });

  // 4 minicourses (2 free + 2 paid 2500/5000 NGN)
  const freeNumberSense = courseNumberSense();
  const algebra = courseAlgebra();
  const computerBasics = courseComputerBasics();
  const programmingLogic = courseProgrammingLogic();
  for (const c of [freeNumberSense, algebra, computerBasics, programmingLogic]) {
    d('minicourses', {
      slug: slugify(c.title),
      title: c.title,
      description: c.description,
      duration: c.duration,
      price: c.price,
      category: c.category,
      tags: c.tags,
      difficulty: c.difficulty,
      coverImage: '',
      status: 'published',
      trackIds: [],
      learningObjectives: c.learningObjectives,
      mindmap: c.mindmap,
      keynoteContent: c.keynoteContent,
      flashcards: c.flashcards,
      enrollmentCount: 0,
      rating: 0,
      reviewCount: 0,
      createdBy: 'withridwanullah@gmail.com',
    });
  }

  // 2 tracks (linked to minicourse uids after insert — self-healing below)
  d('tracks', { code: 'MTS101', title: 'Mathematics Foundations', description: 'Number sense through algebra: the MTS101 path from confident arithmetic to linear equations.', category: 'Mathematics', subject: 'Mathematics', level: '100L', minicourseIds: [], createdBy: 'withridwanullah@gmail.com' });
  d('tracks', { code: 'CTS101', title: 'Computing Basics', description: 'Digital literacy to programming logic: the CTS101 path from hardware basics to algorithmic thinking.', category: 'Computing', subject: 'Computing', level: '100L', minicourseIds: [], createdBy: 'withridwanullah@gmail.com' });

  // categories + tags
  for (const name of ['Mathematics', 'Computing']) d('categories', { name, slug: slugify(name) });
  for (const name of ['mathematics', 'numbers', 'arithmetic', 'algebra', 'equations', 'computing', 'digital-literacy', 'basics', 'programming', 'logic']) {
    d('tags', { name, slug: slugify(name) });
  }

  return { docs, courseTitles: [freeNumberSense.title, algebra.title, computerBasics.title, programmingLogic.title], trackCodes: [['MTS101', [freeNumberSense.title, algebra.title]], ['CTS101', [computerBasics.title, programmingLogic.title]]] };
}

async function main() {
  const { docs, courseTitles, trackCodes } = buildSeed();
  if (DRY) {
    console.log(`[dry-run] would ensure ${SCHEMAS.length} collections and seed ${docs.length} documents on ${projectId}:`);
    for (const [col] of SCHEMAS) console.log(`  collection: ${col}`);
    for (const { col, doc } of docs) {
      console.log(`  ${col}: ${doc.slug ?? doc.email ?? doc.code ?? doc.name ?? doc.title ?? '(doc)'}`);
    }
    const totalFlashcards = docs.filter((x) => x.col === 'minicourses').reduce((s, x) => s + x.doc.flashcards.length, 0);
    const totalNodes = docs.filter((x) => x.col === 'minicourses').reduce((s, x) => s + x.doc.mindmap.nodes.length, 0);
    console.log(`  minicourses: ${courseTitles.length} (flashcards embedded: ${totalFlashcards}, mindmap nodes: ${totalNodes})`);
    return;
  }

  console.log(`Ensuring ${SCHEMAS.length} collections on ${projectId} ...`);
  let ensureFailed = 0;
  for (const [name, fields] of SCHEMAS) {
    try { await lb.ensureCollection(name, fields); console.log(`  ok: ${name}`); }
    catch (e) { ensureFailed++; console.error(`  FAILED: ${name}: ${String(e?.message ?? e).slice(0, 120)}`); }
  }

  // password hash for the owner admin
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'Laailaaha-illa-ALLAH1';
  for (const { col, doc } of docs) {
    if (col === 'users' && doc.passwordHash === '__SCRYPT_ADMIN__') doc.passwordHash = await hashPassword(adminPassword);
  }

  console.log(`Seeding ${docs.length} documents (idempotent by email/code/title/slug) ...`);
  let created = 0, skipped = 0, failed = 0;
  for (const { col, doc } of docs) {
    const identity = doc.email ?? doc.code ?? doc.slug ?? doc.name ?? doc.title ?? null;
    const idField = doc.email && col === 'users' ? 'email' : (doc.code && col === 'tracks' ? 'code' : (doc.slug ? 'slug' : 'title'));
    try {
      if (identity) {
        const res = await lb.query(col, { filter: { field: idField, op: 'eq', value: identity }, limit: 1 });
        if (res.data?.length) { skipped++; continue; }
      }
      await lb.insert(col, doc);
      created++;
    } catch (e) { failed++; console.error(`  FAILED ${col}/${identity}: ${String(e?.message ?? e).slice(0, 140)}`); }
  }

  // self-healing track↔minicourse links (by title lookups; idempotent)
  let linksFixed = 0;
  for (const [code, titles] of trackCodes) {
    try {
      const trackRes = await lb.query('tracks', { filter: { field: 'code', op: 'eq', value: code }, limit: 1 });
      const track = trackRes.data?.[0];
      if (!track) continue;
      const ids = [];
      for (const title of titles) {
        const mcRes = await lb.query('minicourses', { filter: { field: 'title', op: 'eq', value: title }, limit: 1 });
        if (mcRes.data?.[0]?.uid) ids.push(mcRes.data[0].uid);
      }
      const current = JSON.stringify(track.minicourseIds ?? []);
      const desired = JSON.stringify(ids);
      if (current !== desired) {
        await lb.update('tracks', track.id, { minicourseIds: ids, updatedAt: nowIso() });
        linksFixed++;
      }
      // keep each minicourse's trackIds pointing at the track too
      for (const mcId of ids) {
        const mc = (await lb.query('minicourses', { filter: { field: 'uid', op: 'eq', value: mcId }, limit: 1 })).data?.[0];
        if (mc && !(Array.isArray(mc.trackIds) && mc.trackIds.includes(track.uid))) {
          await lb.update('minicourses', mc.id, { trackIds: [...(Array.isArray(mc.trackIds) ? mc.trackIds : []), track.uid], updatedAt: nowIso() });
        }
      }
    } catch (e) { console.error(`  FAILED track link ${code}: ${String(e?.message ?? e).slice(0, 140)}`); }
  }

  console.log(`Seed complete: created=${created} skipped(existing)=${skipped} failed=${failed} trackLinksUpdated=${linksFixed} collectionEnsureFailed=${ensureFailed}`);
}

main().catch((e) => { console.error(String(e?.stack ?? e)); process.exit(1); });
