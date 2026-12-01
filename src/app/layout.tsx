import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MOTAGEM PLUSS",
  description: "אופנת גברים ונעליים פרימיום · أزياء وأحذية رجالية فاخرة",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="he" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
