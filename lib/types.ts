import type { UserStatusValue, UserTypeValue } from "@/lib/constants";
export type UserRecord = { id: string; name: string; type: UserTypeValue; status: UserStatusValue };
