import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "anelyamedtest",
  description: "Подготовка к медицинским вступительным тестам в режиме экзамена и тренировки."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
