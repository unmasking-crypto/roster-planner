import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Roster Planner",
  description: "Weekly roster from seeded fake staff and shifts",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
