import { z } from "zod";
import { USER_STATUSES, USER_TYPES } from "@/lib/constants";
export const LoginSchema = z.object({ username: z.string().trim(), password: z.string() });
export const CreateUserSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1, "Name is required."),
  type: z.enum(USER_TYPES),
  status: z.enum(USER_STATUSES),
});
export const UpdateUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  type: z.enum(USER_TYPES),
  status: z.enum(USER_STATUSES),
});
export const DeleteUsersSchema = z.object({ ids: z.array(z.string().uuid()).min(1, "Select at least one user.") });
