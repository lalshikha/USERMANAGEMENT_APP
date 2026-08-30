import type { Metadata } from "next";
import "@/app/globals.css";
export const metadata: Metadata = {
  title: "User Management App",
  description: "Login, add users, search users, edit users, and delete users.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
