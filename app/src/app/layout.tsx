import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import ClientLayout from "./ClientLayout";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Zabala Carpooling - Coche Compartido",
  description: "Aplicación de coche compartido para empleados de Zabala Innovation Consulting. Reduce emisiones, ahorra costes y mejora la movilidad sostenible.",
  keywords: ["carpooling", "coche compartido", "sostenibilidad", "Zabala", "movilidad"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${inter.variable} antialiased`}>
        <AppProvider>
          <ClientLayout>{children}</ClientLayout>
        </AppProvider>
      </body>
    </html>
  );
}
