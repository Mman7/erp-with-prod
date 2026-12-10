import { z } from "zod";

export const safeUserSchema = z
  .object({
    id: z.string().min(1),
    email: z.email(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .strict();

export type SafeUser = z.infer<typeof safeUserSchema>;

export type AuthCredentials = {
  email: string;
  password: string;
  confirmPassword?: string;
};
