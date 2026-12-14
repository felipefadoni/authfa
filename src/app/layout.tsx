import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./console.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "Authfa",
    template: "%s · Authfa",
  },
  description: "Console de identidade e acesso com realms, usuários, clientes e OpenID Connect.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
