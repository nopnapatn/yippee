export const KUDOS_CATEGORIES = [
  "helping_hand",
  "teamwork",
  "ownership",
  "innovation",
  "above_beyond",
] as const;

export type KudosCategory = (typeof KUDOS_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<KudosCategory, string> = {
  helping_hand: "Helping Hand",
  teamwork: "Teamwork",
  ownership: "Ownership",
  innovation: "Innovation",
  above_beyond: "Above & Beyond",
};

export type Employee = {
  id: string;
  name: string;
  department: string;
  avatar: string;
};

export type Kudos = {
  id: string;
  fromName: string;
  toName: string;
  message: string;
  category: KudosCategory;
  reactions: number;
  createdAt: string;
};

export type CreateKudosInput = {
  fromName: string;
  toName: string;
  message: string;
  category: KudosCategory;
};

export type CategoryFilter = "all" | KudosCategory;
