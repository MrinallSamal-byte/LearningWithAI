export type Language = {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
};

export type Track = {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
  topics: string[];
};

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export const LANGUAGES: Language[] = [
  {
    id: 'python',
    name: 'Python',
    icon: '🐍',
    color: '#3776AB',
    description: 'Clean, readable, and perfect for learning. Great for data science, AI, and backend.',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    icon: '⚡',
    color: '#F7DF1E',
    description: 'The language of the web. Build interactive sites, servers, and everything in between.',
  },
  {
    id: 'java',
    name: 'Java',
    icon: '☕',
    color: '#ED8B00',
    description: 'Object-oriented and widely used in enterprise, Android, and large systems.',
  },
  {
    id: 'cpp',
    name: 'C++',
    icon: '⚙️',
    color: '#00599C',
    description: 'Powerful and fast. Learn how memory works and build high-performance software.',
  },
  {
    id: 'go',
    name: 'Go',
    icon: '🦫',
    color: '#00ADD8',
    description: 'Simple, fast, and built for modern cloud infrastructure and concurrency.',
  },
];

export const TRACKS: Track[] = [
  {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    icon: 'Binary',
    description: 'Master arrays, trees, graphs, sorting, and dynamic programming. The foundation of technical interviews.',
    color: '#22C55E',
    topics: [
      'Arrays & Strings',
      'Linked Lists',
      'Stacks & Queues',
      'Hash Tables',
      'Binary Trees',
      'Binary Search Trees',
      'Heaps',
      'Graphs',
      'Sorting Algorithms',
      'Searching Algorithms',
      'Recursion',
      'Dynamic Programming',
      'Greedy Algorithms',
      'Backtracking',
    ],
  },
  {
    id: 'fundamentals',
    name: 'Programming Fundamentals',
    icon: 'BookOpen',
    description: 'Variables, loops, conditionals, functions, and the building blocks of every program.',
    color: '#0EA5E9',
    topics: [
      'Variables & Data Types',
      'Operators & Expressions',
      'Conditional Logic',
      'Loops & Iteration',
      'Functions & Scope',
      'Arrays & Collections',
      'Strings & Text Processing',
      'Error Handling',
      'File I/O Basics',
      'Modules & Imports',
    ],
  },
  {
    id: 'oop',
    name: 'Object-Oriented Programming',
    icon: 'Boxes',
    description: 'Classes, inheritance, polymorphism, encapsulation, and design patterns.',
    color: '#F59E0B',
    topics: [
      'Classes & Objects',
      'Constructors & Destructors',
      'Inheritance',
      'Polymorphism',
      'Encapsulation',
      'Abstraction',
      'Interfaces & Abstract Classes',
      'Design Patterns',
      'SOLID Principles',
    ],
  },
  {
    id: 'security',
    name: 'Secure Coding',
    icon: 'Shield',
    description: 'Learn how attackers think and how to write code that resists common security vulnerabilities.',
    color: '#EF4444',
    topics: [
      'SQL Injection',
      'XSS (Cross-Site Scripting)',
      'Buffer Overflows',
      'Input Validation',
      'Authentication & Authorization',
      'Cryptography Basics',
      'Secure Session Management',
      'OWASP Top 10',
    ],
  },
  {
    id: 'system-design',
    name: 'System Design',
    icon: 'Network',
    description: 'Design scalable systems: load balancing, caching, databases, and microservices.',
    color: '#8B5CF6',
    topics: [
      'Client-Server Architecture',
      'Load Balancing',
      'Caching Strategies',
      'Database Design',
      'Database Indexing',
      'Microservices',
      'Message Queues',
      'CDN & Edge Computing',
      'Scalability Patterns',
    ],
  },
  {
    id: 'interview-prep',
    name: 'Interview Prep',
    icon: 'Target',
    description: 'Practice with real interview-style problems and learn how to communicate your thinking.',
    color: '#EC4899',
    topics: [
      'Two Pointers',
      'Sliding Window',
      'Fast & Slow Pointers',
      'Merge Intervals',
      'Top K Elements',
      'Binary Search',
      'Subsets & Permutations',
      'System Design Interviews',
      'Behavioral Interviews',
    ],
  },
];

export const DIFFICULTIES: { id: Difficulty; label: string; description: string; color: string }[] = [
  {
    id: 'beginner',
    label: 'Beginner',
    description: 'New to programming or this topic. Start from the basics with plenty of guidance.',
    color: '#22C55E',
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    description: 'Comfortable with basics, ready for deeper concepts and more complex problems.',
    color: '#F59E0B',
  },
  {
    id: 'advanced',
    label: 'Advanced',
    description: 'Experienced and looking for challenging problems and edge cases.',
    color: '#EF4444',
  },
];

export function getLanguage(id: string): Language | undefined {
  return LANGUAGES.find((l) => l.id === id);
}

export function getTrack(id: string): Track | undefined {
  return TRACKS.find((t) => t.id === id);
}
