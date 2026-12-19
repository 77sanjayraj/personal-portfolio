/**
 * Everything personal on the site lives in this one file.
 * Content is taken from the résumé in /public/resume.pdf.
 */

import type { StaticImageData } from "next/image";
import certClaudeCode from "@/public/certificates/claude-code.webp";
import certGooglePrompting from "@/public/certificates/google-prompting.webp";
import certHuggingFace from "@/public/certificates/huggingface-genai.webp";
import certIbmAgentic from "@/public/certificates/ibm-agentic-ai.webp";

export type Skill = {
  /** Keyboard key that presses this keycap (single character, A–Z or 0–9). */
  key: string;
  name: string;
  group: "Language" | "AI / ML" | "GenAI" | "Framework" | "Tooling" | "Web";
  /** Short honest line: where or how you have used it. */
  note: string;
};

export type Project = {
  title: string;
  /** Shown on the card; leave out when there is no date to show. */
  year?: string;
  summary: string;
  stack: string[];
  /** What you personally did / learned. */
  highlights: string[];
  links: { label: string; href: string }[];
};

export type ExperienceItem = {
  period: string;
  title: string;
  org: string;
  place?: string;
  points: string[];
};

export type EducationItem = {
  period: string;
  title: string;
  place: string;
  detail: string;
};

export type Certification = {
  title: string;
  issuer?: string;
  /** Certificate image in /public/certificates; makes the row open the viewer. */
  image?: StaticImageData;
  /** Public verification link from the issuer. */
  verify?: string;
};

export const profile = {
  name: "SANJAY RAJ.D",
  initials: "SR",
  role: "AI Engineer · Machine Learning Engineer",
  status: "Final-year B.Tech (AI & Data Science) · open to AI / ML roles",
  location: "Ariyalur, Tamil Nadu",
  email: "sanjayraj.d007@gmail.com",
  links: {
    github: "https://github.com/77sanjayraj",
    linkedin: "https://www.linkedin.com/in/sanjayraj-ai",
    resume: "/resume.pdf",
  },

  headline: "I build AI that sees, reads and flags what matters.",
  intro:
    "Final-year B.Tech student in Artificial Intelligence and Data Science, with NLP internship experience and hands-on AI projects in healthcare, deepfake detection, fraud detection and spam filtering.",

  about: [
    "I'm a final-year B.Tech student in Artificial Intelligence and Data Science at Kongunadu College of Engineering and Technology, working mostly in Python and Java.",
    "My projects sit where AI meets real problems: a point-of-care PCOS screening kit for rural healthcare, real-time deepfake detection with YOLO, and machine-learning systems that catch financial fraud and spam. Our PCOS kit team won the YUTRY 2026 Overall Championship.",
    "I'm looking for an AI Engineering, Machine Learning or Software Development role where I can ship models into real products and keep learning from experienced engineers.",
  ],

  facts: [
    { label: "Status", value: "Final year · graduating 2027" },
    { label: "Focus", value: "AI / Machine Learning" },
    { label: "Degree", value: "B.Tech, AI & Data Science" },
    { label: "CGPA", value: "7.5 / 10" },
    { label: "Languages", value: "Tamil · English · Japanese (N5)" },
    { label: "Based in", value: "Ariyalur, Tamil Nadu" },
  ],

  experience: [
    {
      period: "Jun 2025 – Jul 2025",
      title: "Natural Language Processing (NLP) Intern",
      org: "Sun Software Solutions",
      place: "Coimbatore, Tamil Nadu",
      points: [
        "Worked on NLP tasks including text preprocessing, tokenization and classification of unstructured text data as part of the AI/ML project team.",
        "Applied machine learning algorithms to train and evaluate text classification models, contributing to improved model accuracy on assigned datasets.",
      ],
    },
    {
      period: "Jan 2025 – Feb 2025",
      title: "Web Development Training",
      org: "Adaovi",
      points: [
        "Developed responsive web pages and interactive user interfaces using HTML, CSS and JavaScript.",
        "Applied modern front-end design principles and UI practices to improve layout structure and user experience.",
      ],
    },
  ] satisfies ExperienceItem[],

  skills: [
    { key: "P", name: "Python", group: "Language", note: "My main language — every ML, NLP and computer-vision project I've built is written in it." },
    { key: "J", name: "Java", group: "Language", note: "Object-oriented programming with classes, inheritance, interfaces and collections, plus solving data-structure and algorithm problems." },
    { key: "S", name: "SQL", group: "Language", note: "Designing relational tables in MySQL and writing queries with joins, filters and aggregates to store, clean and analyse data for ML projects." },
    { key: "G", name: "Git", group: "Tooling", note: "Git and GitHub for version control and team projects, alongside AI assistants like ChatGPT and Claude." },
    { key: "M", name: "Machine Learning", group: "AI / ML", note: "Anomaly detection, predictive modelling and classification — used in FraudGuard AI and SpamGuard AI." },
    { key: "N", name: "NLP", group: "AI / ML", note: "Text preprocessing, tokenization and text classification — from my internship and SpamGuard AI." },
    { key: "A", name: "Agentic AI", group: "GenAI", note: "AI agents that plan, call tools and act on their own — IBM-certified in Agentic AI, plus Claude Code agent projects." },
    { key: "E", name: "Generative AI", group: "GenAI", note: "Building and deploying generative AI apps with LLMs, CLIP, Whisper and Diffusers — Hugging Face Generative AI specialization." },
    { key: "R", name: "LangGraph", group: "GenAI", note: "Stateful, multi-step agent workflows as graphs — from the IBM Agentic AI with LangChain and LangGraph course." },
    { key: "L", name: "LangChain", group: "GenAI", note: "Chains, prompts and tool calling for LLM apps — IBM Agentic AI with LangChain and LangGraph." },
    { key: "H", name: "Hugging Face", group: "GenAI", note: "Transformers, Gradio demos and prompt engineering — Hugging Face Generative AI specialization." },
    { key: "W", name: "HTML/CSS/JS", group: "Web", note: "Responsive pages and interactive UIs, from my web development training at Adaovi." },
  ] satisfies Skill[],

  projects: [
    {
      title: "AI-Based PCOS Biosensing Kit",
      year: "2026",
      summary:
        "A portable point-of-care kit, built by a 3-member team, that monitors hormonal imbalance for rural healthcare. It won the YUTRY 2026 Overall Championship (Health Tech).",
      stack: ["ESP32-S3", "EIS", "AI", "Web"],
      highlights: [
        "Co-developed the portable point-of-care kit prototype",
        "AI-based PCOS risk assessment model and a clinical PCOS digital screening web platform",
        "Graphene-based screen-printed electrodes for AMH detection, tested in buffer solution",
      ],
      links: [{ label: "Live", href: "https://clinica-pcos.netlify.app" }],
    },
    {
      title: "Real-Time Deepfake Detection System",
      summary:
        "Detects manipulated faces in live video by combining YOLO object detection with deep learning models, for digital media authentication.",
      stack: ["Python", "YOLO", "Computer Vision", "Deep Learning"],
      highlights: [
        "Integrated YOLO-based object detection with deep learning models to analyse live video frames",
        "Face-swap detection logic that flags manipulated video content",
      ],
      links: [],
    },
    {
      title: "FraudGuard AI",
      summary:
        "A machine-learning financial fraud detection system that uses anomaly detection to flag suspicious transactions in real time.",
      stack: ["Python", "Machine Learning", "Anomaly Detection"],
      highlights: [
        "Anomaly detection techniques to identify suspicious financial transactions in real time",
        "Feature-driven detection logic that separates fraudulent patterns from legitimate activity",
      ],
      links: [],
    },
    {
      title: "SpamGuard AI",
      summary:
        "A spam email classifier that combines NLP techniques with machine learning to keep unwanted messages out of the inbox.",
      stack: ["Python", "NLP", "Machine Learning"],
      highlights: [
        "Combined natural language processing with machine learning classification",
        "Trained and tuned models to reliably separate spam from legitimate email",
      ],
      links: [],
    },
    {
      title: "This 3D portfolio",
      year: "2026",
      summary:
        "A personal site with three interactive WebGL scenes: a particle hero that reacts to the cursor, a playable skills keyboard and a draggable project ring.",
      stack: ["Next.js", "React", "TypeScript", "three.js"],
      highlights: [
        "Instanced rendering of hundreds of cubes with a hand-written spring simulation",
        "3D scenes load only in the browser and pause when scrolled off screen",
        "Physical keyboard and arrow-key support alongside mouse and touch",
      ],
      links: [{ label: "Source", href: "https://github.com/77sanjayraj/personal-portfolio" }],
    },
  ] satisfies Project[],

  education: [
    {
      period: "Aug 2023 – Aug 2027",
      title: "B.Tech, Artificial Intelligence and Data Science",
      place: "Kongunadu College of Engineering and Technology · Tiruchirappalli",
      detail: "CGPA: 7.5 / 10",
    },
    {
      period: "2022 – 2023",
      title: "Higher Secondary Certificate (HSC)",
      place: "Sowdambikaa Higher Secondary School · Thuraiyur",
      detail: "Score: 74%",
    },
    {
      period: "2020 – 2021",
      title: "Secondary School Leaving Certificate (SSLC)",
      place: "Swami Higher Secondary School · Keelapalur",
      detail: "All Pass batch (COVID-19)",
    },
  ] satisfies EducationItem[],

  certifications: [
    {
      title: "Agentic AI with LangChain and LangGraph",
      issuer: "IBM · Coursera, Dec 2026",
      image: certIbmAgentic,
      verify: "https://coursera.org/verify/U6YEB2XTNDZ1",
    },
    {
      title: "Generative AI Development with Hugging Face (Specialization, 3 courses)",
      issuer: "Hugging Face · Coursera, Dec 2026",
      image: certHuggingFace,
      verify: "https://coursera.org/verify/specialization/GKMETMK3HSMM",
    },
    {
      title: "Google Prompting Essentials (Specialization, 4 courses)",
      issuer: "Google · Coursera, Dec 2026",
      image: certGooglePrompting,
      verify: "https://coursera.org/verify/specialization/JO3VTDKUPSP0",
    },
    {
      title: "The Complete Claude Code & Claude Cowork Masterclass (Specialization, 5 courses)",
      issuer: "Stemplicity · Coursera, Dec 2026",
      image: certClaudeCode,
      verify: "https://coursera.org/verify/specialization/TT5GVY2F2PYG",
    },
    { title: "Japanese Language Proficiency Test (JLPT N5)", issuer: "JLPT" },
    { title: "Python for AI & Machine Learning" },
  ] as Certification[],

  achievements: [
    "Won the YUTRY 2026 Overall Championship with the AI-based PCOS biosensing kit.",
    "Recognised across multiple hackathons and project expos for technical execution and leadership in team-based AI project delivery.",
  ],
};
