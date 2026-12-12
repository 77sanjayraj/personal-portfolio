/**
 * Everything personal on the site lives in this one file.
 *
 * Lines marked `TODO` are placeholders: replace them with your real details
 * before you publish. Everything else is derived from what is known so far
 * (your name, and the fact that this portfolio is built with React,
 * Next.js, TypeScript, Tailwind and three.js).
 */

export type Skill = {
  /** Keyboard key that presses this keycap (single character, A–Z or 0–9). */
  key: string;
  name: string;
  group: "Frontend" | "Backend" | "Language" | "Tooling" | "3D";
  /** Short honest line: where or how you have used it. */
  note: string;
};

export type Project = {
  title: string;
  year: string;
  summary: string;
  stack: string[];
  /** What you personally did / learned. */
  highlights: string[];
  links: { label: string; href: string }[];
};

export type EducationItem = {
  period: string;
  title: string;
  place: string;
  detail: string;
};

export const profile = {
  name: "Sanjay Raj D",
  initials: "SD",
  role: "Software Developer",
  status: "Fresher · open to entry-level roles",
  location: "Ariyalur, Tamil Nadu", // TODO
  email: "sanjayraj.d007@gmail.com", // TODO
  links: {
    github: "https://github.com/77sanjayraj", // TODO
    linkedin: "https://www.linkedin.com/in/sanjayraj7/", // TODO
    resume: "/resume.pdf", // TODO: drop your resume into /public/resume.pdf
  },

  headline: "I build interfaces you can touch.",
  intro:
    "I'm a fresh graduate starting my career in software development. I enjoy turning ideas into working, interactive things — this page included.",

  about: [
    "I'm at the start of my journey as a developer, which means I'm hungry to learn, quick to pick up new tools, and happiest when I'm shipping something real.",
    "I like the frontend most: React, TypeScript and a bit of three.js, as you can probably tell. I care about pages that load fast, read clearly and feel good to use.",
    "I'm looking for a first role where I can work alongside experienced engineers, take ownership of small features early, and grow into larger ones.", // TODO: make this yours
  ],

  facts: [
    { label: "Status", value: "Fresher, available now" },
    { label: "Focus", value: "Frontend & web development" },
    { label: "Based in", value: "Ariyalur, Tamil Nadu" }, // TODO
    { label: "Degree", value: "Bachelor of Technology" }, // TODO
  ],

  skills: [
    { key: "H", name: "HTML", group: "Frontend", note: "Semantic, accessible markup is where every page I build starts." },
    { key: "C", name: "CSS", group: "Frontend", note: "Layouts with grid and flexbox, responsive design, motion." },
    { key: "J", name: "JavaScript", group: "Language", note: "The language I reach for first — DOM, async, modern ES features." },
    { key: "T", name: "TypeScript", group: "Language", note: "Typed components and data — this whole site is written in it." },
    { key: "R", name: "React", group: "Frontend", note: "Components, hooks and state. This portfolio is a React app." },
    { key: "N", name: "Next.js", group: "Frontend", note: "App Router, server and client components, static rendering." },
    { key: "W", name: "Tailwind", group: "Frontend", note: "Utility-first styling for building UIs quickly and consistently." },
    { key: "3", name: "Three.js", group: "3D", note: "Interactive WebGL scenes with React Three Fiber — every 3D piece on this page." },
    { key: "G", name: "Git", group: "Tooling", note: "Branches, commits, pull requests — working the way teams do." },
    { key: "O", name: "Node.js", group: "Backend", note: "Scripts, simple APIs and tooling on the server side." }, // TODO: keep only what you know
    { key: "S", name: "SQL", group: "Backend", note: "Querying and modelling relational data." }, // TODO
    { key: "P", name: "Python", group: "Language", note: "Problem solving and small automation scripts." }, // TODO
  ] satisfies Skill[],

  projects: [
    {
      title: "This 3D portfolio",
      year: "2026",
      summary:
        "A personal site with three interactive WebGL scenes: a particle hero that reacts to the cursor, a playable skills keyboard and a draggable project ring.",
      stack: ["Next.js", "React", "TypeScript", "three.js", "R3F"],
      highlights: [
        "Instanced rendering of hundreds of cubes with a hand-written spring simulation",
        "3D scenes load only in the browser and pause when scrolled off screen",
        "Physical keyboard and arrow-key support alongside mouse and touch",
      ],
      links: [{ label: "Source", href: "https://github.com/your-handle/portfolio" }], // TODO
    },
    {
      title: "Your project title", // TODO
      year: "2025",
      summary:
        "One or two sentences on what it does and who it's for. Final-year projects, hackathon builds and personal tools all count.",
      stack: ["React", "Node.js", "SQL"],
      highlights: [
        "The part you built yourself",
        "A problem you hit and how you solved it",
        "A result: users, speed, grade, prize",
      ],
      links: [{ label: "Live", href: "#" }, { label: "Source", href: "#" }],
    },
    {
      title: "Another project", // TODO
      year: "2025",
      summary: "Keep these short — recruiters skim. Lead with the outcome, then the tech.",
      stack: ["Python", "Git"],
      highlights: ["What you built", "What you learned"],
      links: [{ label: "Source", href: "#" }],
    },
    {
      title: "Mini project", // TODO
      year: "2024",
      summary: "Smaller builds are fine too: a clone you made better, a CLI tool, a course capstone.",
      stack: ["JavaScript", "CSS"],
      highlights: ["What makes it interesting"],
      links: [{ label: "Source", href: "#" }],
    },
  ] satisfies Project[],

  education: [
    {
      period: "20XX – 20XX", // TODO
      title: "Your degree",
      place: "Your college / university",
      detail: "Relevant coursework, final-year project, or grade.",
    },
    {
      period: "20XX", // TODO
      title: "Certification or course",
      place: "Issuer",
      detail: "Something you completed outside the classroom.",
    },
  ] satisfies EducationItem[],
};
