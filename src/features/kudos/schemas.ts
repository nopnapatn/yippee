import { z } from "zod";
import { KUDOS_CATEGORIES } from "@/features/kudos/types";

export const kudosCategorySchema = z.enum(KUDOS_CATEGORIES);

export const createKudosSchema = z
  .object({
    fromName: z.string().trim().min(1, "Sender is required"),
    toName: z.string().trim().min(1, "Recipient is required"),
    message: z
      .string()
      .trim()
      .min(5, "Message must be at least 5 characters")
      .max(500, "Message must be at most 500 characters"),
    category: kudosCategorySchema,
  })
  .refine((value) => value.fromName !== value.toName, {
    message: "You cannot send Kudos to yourself",
    path: ["toName"],
  });

export const kudosIdSchema = z.string().trim().min(1, "Kudos id is required");

export type CreateKudosPayload = z.infer<typeof createKudosSchema>;
