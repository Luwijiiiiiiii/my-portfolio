import type { StaticImageData } from "next/image";
import dataMining from "@/assets/data-mining.webp";
import fightingGame from "@/assets/fighting-game.webp";
import hexed from "@/assets/hexed.webp";
import locatour from "@/assets/locatour.webp";
import maeC from "@/assets/mae-c.webp";
import pathfinding from "@/assets/pathfinding.webp";
import thesisRouteOptimizer from "@/assets/thesis-route-optimizer.webp";

export type Project = {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
  image: StaticImageData;
  alt: string;
  status?: "Finished" | "Ongoing";
  /** Small or odd-shaped captures are letterboxed instead of cropped. */
  contain?: boolean;
};

export const profile = {
  name: "Luigi Ancheta",
  role: "Full-Stack & Mobile Developer",
  intro:
    "I take features from database design to a polished screen, on web and mobile.",
  about: [
    "At Forhu I was the main builder of two mobile codebases, in React Native and Flutter, and owned payments, feed ranking and permissions work on a Node.js and Postgres API.",
    "I'm a Computer Science student based in Baguio, Philippines, and I make pixel art games on the side.",
  ],
};

export const jobs = [
  {
    company: "Forhu",
    role: "Full-Stack / Mobile Developer",
    date: "June 2026 – December 2026",
    summary:
      "Delivered 268 pull requests across 6 repositories and four products, 256 of them merged. Worked from database design to finished screens.",
    work: [
      {
        name: "Chumme",
        area: "Flutter and React Native apps",
        description:
          "Main builder of both mobile apps: community Circles with live chat, threads and voice notes, a karaoke and music player with timed lyrics, and live sports rooms.",
      },
      {
        name: "FoxPassport",
        area: "Payments, feed and permissions",
        description:
          "Designed the Stripe Connect payment and payout flow across API, web admin and mobile. Built the \"For you\" feed ranking and redesigned the landing page.",
      },
      {
        name: "BoostK",
        area: "Real-time notifications and support desk",
        description:
          "Shipped 60 pull requests in 4 weeks, including live notifications over RabbitMQ and server-sent events, and a secured Socket.IO relay.",
      },
      {
        name: "Gatecloses",
        area: "Messaging and search",
        description:
          "Added messaging with reactions and voice messages, server-side search, and flight search with date pickers.",
      },
    ],
  },
];

export const projects: Project[] = [
  {
    title: "Thesis: Waste Collection Route Optimizer",
    description:
      "Thesis with Jahziel Pasing. Plans garbage collection routes using Christofides and A*, cutting distance by 50.67% across 100 simulated Baguio scenarios.",
    href: "https://thesis-waste-collection.vercel.app",
    linkLabel: "Open app",
    image: thesisRouteOptimizer,
    alt: "Map of Baguio City comparing an A* collection route with the traditional route, beside the list of stops",
    status: "Finished",
  },
  {
    title: "2D Fighting Game",
    description: "A 2D local fighting game made in Python with Pygame.",
    href: "https://github.com/Luwijiiiiiiii/PyGameTest",
    linkLabel: "View code",
    image: fightingGame,
    alt: "Two pixel art fighters facing off in a forest arena",
    status: "Finished",
  },
  {
    title: "heXed",
    description: "A roguelike game.",
    href: "https://github.com/Luwijiiiiiiii/heXed",
    linkLabel: "View code",
    image: hexed,
    alt: "heXed title screen with a blond warrior, rune stones and mountains",
    status: "Ongoing",
  },
  {
    title: "LocaTour",
    description: "A tour guide to Baguio, built inside your device.",
    href: "https://github.com/Luwijiiiiiiii/Locatour",
    linkLabel: "View code",
    image: locatour,
    alt: "LocaTour app icon on a phone splash screen",
    status: "Ongoing",
  },
  {
    title: "Data Mining",
    description:
      "A data analysis of how VRAM, used price, retail price and 3D benchmarks correlate.",
    href: "https://github.com/Luwijiiiiiiii/DataMiningPhase3",
    linkLabel: "View code",
    image: dataMining,
    alt: "Scatter plot of graphics card wattage against retail price",
  },
  {
    title: "A* Pathfinding Integration",
    description:
      "The A* pathfinding algorithm applied to garbage collection routes.",
    href: "https://colab.research.google.com/drive/1kjmddv0BkEO22YR5IEkvE7c4pVyTLo2p?usp=sharing",
    linkLabel: "Open notebook",
    image: pathfinding,
    alt: "City map with a blue route connecting several collection points",
  },
  {
    title: "Mae-C: Modified Priority Scheduling",
    description:
      "A scheduling system where each process gets an automated priority level that varies with its age.",
    href: "https://github.com/Luwijiiiiiiii/Mae-C-A-modified-Priority-Scheduling-System",
    linkLabel: "View code",
    image: maeC,
    alt: "Header of the MaeC.ipynb notebook in Google Colab",
    contain: true,
  },
];

/** tile is the 3×5 pixel lettering on the collectible in the street. */
export const languages = [
  { name: "TypeScript", kind: "Programming language", glyph: "TS", tile: "TS", color: "#8fb4e8" },
  { name: "Python", kind: "Programming language", glyph: "PY", tile: "PY", color: "#ffc95c" },
  { name: "Java", kind: "Programming language", glyph: "JA", tile: "JA", color: "#f2855c" },
  { name: "C++", kind: "Programming language", glyph: "C+", tile: "C+", color: "#7fc4d6" },
  { name: "C#", kind: "Scripting and programming language", glyph: "C#", tile: "CS", color: "#9bd08a" },
  { name: "GDScript", kind: "Scripting language", glyph: "GD", tile: "GD", color: "#e9e2c8" },
  { name: "Dart", kind: "Programming language", glyph: "DA", tile: "DA", color: "#6fd0c0" },
];

export const toolkit = [
  {
    area: "Frontend",
    tools: ["React", "Next.js", "Vite", "TanStack Query", "TanStack Router", "Tailwind", "Socket.IO"],
  },
  { area: "Mobile", tools: ["Flutter", "React Native", "Expo", "Reanimated"] },
  {
    area: "Backend",
    tools: ["Node.js", "Express", "PostgreSQL", "Prisma", "Better Auth", "Stripe Connect", "AWS S3", "AWS SQS", "RabbitMQ", "Redis"],
  },
  {
    area: "Quality and delivery",
    tools: ["GitHub Actions CI", "Sentry", "Flutter golden tests", "Architecture decision records", "REST API design"],
  },
  {
    area: "Creative",
    tools: ["Digital illustration", "UI and brand design", "CSS/SVG animation", "Midjourney", "Stable Diffusion"],
  },
  { area: "Other", tools: ["SAP AI Launchpad"] },
];

export const trainings = [
  {
    title: "AI and Machine Learning Powering Intelligent Systems",
    date: "March 2026",
    description:
      "Took part in a webinar on different kinds of AI, their tools and their potential.",
  },
  {
    title: "AI Python for Beginners",
    date: "2025",
    description: "Finished the course provided by DeepLearning.AI.",
  },
  {
    title: "SAP Analytics Cloud Training Session",
    date: "May 2025",
    description:
      "Joined an SAP Analytics Cloud training session and explored the world of data analysis.",
  },
  {
    title: "Bitskwela Blockchain Seminar and Workshop",
    date: "November 2024",
    description:
      "Learned what blockchain is, how it works and how its security holds up.",
  },
];

export const schools = [
  {
    name: "University of the Cordilleras",
    date: "2022 – Present",
    description:
      "Spent my first year in Computer Engineering, then shifted to Computer Science.",
  },
  {
    name: "Diadi National High School",
    date: "2022",
    description:
      "Science, Technology, Engineering and Mathematics strand. Graduated with High Honor.",
  },
  { name: "Manuel A. Roxas Elementary School", date: "2016", description: "" },
];

export const socials = [
  {
    name: "LinkedIn",
    handle: "luigi-vhond-ancheta",
    href: "https://www.linkedin.com/in/luigi-vhond-ancheta-03a771406/",
  },
  {
    name: "GitHub",
    handle: "Luwijiiiiiiii",
    href: "https://github.com/Luwijiiiiiiii",
  },
  {
    name: "Instagram",
    handle: "@potatowejj",
    href: "https://www.instagram.com/potatowejj",
  },
];
