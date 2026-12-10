import type { Employee, KudosCategory } from "@/features/kudos/types";

export const CARD_TONES = [
  "bg-kudos-yellow",
  "bg-kudos-pink",
  "bg-kudos-blue",
  "bg-kudos-green",
  "bg-kudos-purple",
] as const;

export function cardToneForId(id: string): (typeof CARD_TONES)[number] {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash + id.charCodeAt(index) * (index + 1)) % CARD_TONES.length;
  }
  return CARD_TONES[hash] ?? CARD_TONES[0];
}

export function initialsForName(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function findEmployee(
  employees: Employee[],
  name: string,
): Employee | undefined {
  return employees.find((employee) => employee.name === name);
}

export function formatKudosDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

export const CATEGORY_FILTERS: Array<{
  value: "all" | KudosCategory;
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "helping_hand", label: "Helping Hand" },
  { value: "teamwork", label: "Teamwork" },
  { value: "ownership", label: "Ownership" },
  { value: "innovation", label: "Innovation" },
  { value: "above_beyond", label: "Above & Beyond" },
];
