export const AUTH_COOKIE_NAME = "um_auth";
export const AUTH_COOKIE_VALUE = "authenticated";
export const VALID_LOGIN = { username: "user", password: "1234" } as const;
export const USER_TYPES = ["general", "admin", "vendor"] as const;
export const USER_STATUSES = ["active", "inactive"] as const;
export type UserTypeValue = (typeof USER_TYPES)[number];
export type UserStatusValue = (typeof USER_STATUSES)[number];
