import type { Metadata } from "next";
import "./globals.css";
import "@xyflow/react/dist/style.css";

export const metadata: Metadata = {
  title: "Custom LLM Dashboard",
  description: "SOTA Layered Contextual Engineering Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-cyber-black text-foreground min-h-screen">
        <div className="fixed inset-0 bg-cyber-grid opacity-20 pointer-events-none z-0"></div>
        <main className="relative z-10">
          {children}
        </main>
      </body>
    </html>
  );
}
