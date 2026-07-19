"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SYLLABUS_TEMPLATES = void 0;
exports.SYLLABUS_TEMPLATES = {
    GATE: [
        {
            name: "Operating Systems",
            code: "CS-OS",
            chapters: [
                { title: "Processes and Threads", estimatedHours: 8, difficulty: "EASY", priority: "HIGH" },
                { title: "CPU Scheduling Algorithms", estimatedHours: 10, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Process Synchronization & Semaphores", estimatedHours: 14, difficulty: "HARD", priority: "HIGH" },
                { title: "Deadlocks Detection & Prevention", estimatedHours: 8, difficulty: "MEDIUM", priority: "MEDIUM" },
                { title: "Memory Management & Virtual Memory", estimatedHours: 15, difficulty: "HARD", priority: "HIGH" },
                { title: "File Systems & Disk Scheduling", estimatedHours: 8, difficulty: "EASY", priority: "MEDIUM" }
            ]
        },
        {
            name: "Database Management Systems",
            code: "CS-DBMS",
            chapters: [
                { title: "ER Model & Relational Algebra", estimatedHours: 10, difficulty: "EASY", priority: "HIGH" },
                { title: "SQL Queries & Schema Design", estimatedHours: 12, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Database Normalization (1NF to BCNF)", estimatedHours: 12, difficulty: "HARD", priority: "HIGH" },
                { title: "Transactions & Concurrency Control", estimatedHours: 12, difficulty: "HARD", priority: "HIGH" },
                { title: "File Structures & Indexing (B/B+ Trees)", estimatedHours: 10, difficulty: "MEDIUM", priority: "MEDIUM" }
            ]
        },
        {
            name: "Computer Networks",
            code: "CS-CN",
            chapters: [
                { title: "Concept of Layering & Physical Layer", estimatedHours: 6, difficulty: "EASY", priority: "LOW" },
                { title: "Data Link Layer (Flow & Error Control)", estimatedHours: 12, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Network Layer & IPv4/IPv6 Routing", estimatedHours: 16, difficulty: "HARD", priority: "HIGH" },
                { title: "Transport Layer (TCP, UDP, Congestion Control)", estimatedHours: 14, difficulty: "HARD", priority: "HIGH" },
                { title: "Application Layer Protocols (DNS, SMTP, HTTP)", estimatedHours: 8, difficulty: "EASY", priority: "MEDIUM" }
            ]
        },
        {
            name: "Theory of Computation",
            code: "CS-TOC",
            chapters: [
                { title: "Finite Automata & Regular Expressions", estimatedHours: 12, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Context Free Grammars & PDA", estimatedHours: 14, difficulty: "HARD", priority: "HIGH" },
                { title: "Turing Machines & Decidability", estimatedHours: 16, difficulty: "HARD", priority: "HIGH" }
            ]
        },
        {
            name: "Compiler Design",
            code: "CS-CD",
            chapters: [
                { title: "Lexical Analysis & LL(1) Parsing", estimatedHours: 10, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "LR Parsers (SLR, LALR, CLR)", estimatedHours: 14, difficulty: "HARD", priority: "HIGH" },
                { title: "Syntax Directed Translation & Run-time Environments", estimatedHours: 10, difficulty: "MEDIUM", priority: "MEDIUM" },
                { title: "Intermediate Code Generation & Code Optimization", estimatedHours: 12, difficulty: "HARD", priority: "HIGH" }
            ]
        },
        {
            name: "Algorithms & Data Structures",
            code: "CS-DS-ALGO",
            chapters: [
                { title: "Asymptotic Analysis & Recursion", estimatedHours: 8, difficulty: "EASY", priority: "HIGH" },
                { title: "Stacks, Queues, Linked Lists & Trees", estimatedHours: 12, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Searching and Sorting", estimatedHours: 10, difficulty: "EASY", priority: "HIGH" },
                { title: "Divide and Conquer & Greedy Algorithms", estimatedHours: 14, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Dynamic Programming", estimatedHours: 18, difficulty: "HARD", priority: "HIGH" },
                { title: "Graph Traversals (BFS, DFS, MST, Shortest Paths)", estimatedHours: 16, difficulty: "HARD", priority: "HIGH" }
            ]
        }
    ],
    JEE: [
        {
            name: "Physics - Mechanics",
            code: "JEE-PHY-MECH",
            chapters: [
                { title: "Kinematics & Laws of Motion", estimatedHours: 15, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Work, Energy and Power", estimatedHours: 12, difficulty: "EASY", priority: "HIGH" },
                { title: "Rotational Dynamics & Centre of Mass", estimatedHours: 25, difficulty: "HARD", priority: "HIGH" },
                { title: "Gravitation & Simple Harmonic Motion", estimatedHours: 15, difficulty: "MEDIUM", priority: "MEDIUM" }
            ]
        },
        {
            name: "Chemistry - Physical Chemistry",
            code: "JEE-CHEM-PHYS",
            chapters: [
                { title: "Some Basic Concepts & Mole Concept", estimatedHours: 10, difficulty: "EASY", priority: "HIGH" },
                { title: "Atomic Structure & Chemical Bonding", estimatedHours: 15, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Chemical & Ionic Equilibrium", estimatedHours: 20, difficulty: "HARD", priority: "HIGH" },
                { title: "Thermodynamics & Thermochemistry", estimatedHours: 18, difficulty: "HARD", priority: "HIGH" }
            ]
        },
        {
            name: "Mathematics - Calculus",
            code: "JEE-MATH-CALC",
            chapters: [
                { title: "Limits, Continuity and Differentiability", estimatedHours: 15, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Application of Derivatives", estimatedHours: 18, difficulty: "HARD", priority: "HIGH" },
                { title: "Indefinite & Definite Integration", estimatedHours: 22, difficulty: "HARD", priority: "HIGH" },
                { title: "Differential Equations", estimatedHours: 12, difficulty: "MEDIUM", priority: "MEDIUM" }
            ]
        }
    ],
    NEET: [
        {
            name: "Biology - Human Physiology",
            code: "NEET-BIO-PHYSIO",
            chapters: [
                { title: "Breathing and Exchange of Gases", estimatedHours: 8, difficulty: "EASY", priority: "HIGH" },
                { title: "Body Fluids and Circulation", estimatedHours: 10, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Excretory Products and Elimination", estimatedHours: 8, difficulty: "MEDIUM", priority: "MEDIUM" },
                { title: "Locomotion and Movement", estimatedHours: 8, difficulty: "EASY", priority: "MEDIUM" },
                { title: "Neural Control & Chemical Coordination", estimatedHours: 14, difficulty: "HARD", priority: "HIGH" }
            ]
        },
        {
            name: "Biology - Genetics & Evolution",
            code: "NEET-BIO-GEN",
            chapters: [
                { title: "Principles of Inheritance and Variation", estimatedHours: 15, difficulty: "HARD", priority: "HIGH" },
                { title: "Molecular Basis of Inheritance", estimatedHours: 18, difficulty: "HARD", priority: "HIGH" },
                { title: "Evolutionary Biology", estimatedHours: 10, difficulty: "MEDIUM", priority: "HIGH" }
            ]
        }
    ],
    UPSC: [
        {
            name: "Indian Polity",
            code: "UPSC-POLITY",
            chapters: [
                { title: "Constitutional Framework & Salient Features", estimatedHours: 20, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Fundamental Rights & DPSP", estimatedHours: 25, difficulty: "HARD", priority: "HIGH" },
                { title: "Union & State Executive/Legislature", estimatedHours: 30, difficulty: "HARD", priority: "HIGH" },
                { title: "Judiciary (Supreme Court, High Court, Subordinate)", estimatedHours: 15, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Local Government (Panchayats & Municipalities)", estimatedHours: 12, difficulty: "EASY", priority: "MEDIUM" }
            ]
        },
        {
            name: "Modern Indian History",
            code: "UPSC-HISTORY",
            chapters: [
                { title: "Establishment of British Rule in India", estimatedHours: 15, difficulty: "EASY", priority: "MEDIUM" },
                { title: "Revolt of 1857 & Early National Movements", estimatedHours: 18, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Gandhian Era & Freedom Struggle", estimatedHours: 25, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Administrative & Constitutional Developments", estimatedHours: 15, difficulty: "HARD", priority: "HIGH" }
            ]
        }
    ],
    CAT: [
        {
            name: "Quantitative Aptitude",
            code: "CAT-QUANT",
            chapters: [
                { title: "Number Systems & Progressions", estimatedHours: 12, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Arithmetic (Percentages, Profit/Loss, SI/CI, Ratio)", estimatedHours: 20, difficulty: "EASY", priority: "HIGH" },
                { title: "Algebra (Equations, Inequalities, Functions, Logarithms)", estimatedHours: 18, difficulty: "HARD", priority: "HIGH" },
                { title: "Geometry & Mensuration", estimatedHours: 15, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Modern Maths (Permutations, Combinations, Probability)", estimatedHours: 12, difficulty: "HARD", priority: "HIGH" }
            ]
        },
        {
            name: "Logical Reasoning & Data Interpretation",
            code: "CAT-LRDI",
            chapters: [
                { title: "Data Arrangements & Puzzles", estimatedHours: 15, difficulty: "HARD", priority: "HIGH" },
                { title: "Data Tables, Bar Graphs, Pie Charts & Caselets", estimatedHours: 15, difficulty: "MEDIUM", priority: "HIGH" },
                { title: "Logical Venn Diagrams & Set Theory", estimatedHours: 10, difficulty: "MEDIUM", priority: "MEDIUM" }
            ]
        }
    ]
};
