/** Sections of the portfolio, in the order they stand along the street. */
export const places = [
  { id: "about", label: "About", hint: "Who is Luigi?" },
  { id: "experience", label: "Experience", hint: "What I built at Forhu" },
  { id: "projects", label: "Projects", hint: "Games, apps and algorithms" },
  { id: "skills", label: "Skills", hint: "Languages and tools in the inventory" },
  { id: "training", label: "Training", hint: "Seminars and courses" },
  { id: "education", label: "Education", hint: "Schools attended" },
  { id: "contact", label: "Contact", hint: "Catch a ride to my socials" },
] as const;

export type PlaceId = (typeof places)[number]["id"];
