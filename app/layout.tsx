import "../styles/globals.css";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata = { title: "Tennis Similarity Map", description: "Explore player-season styles" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <head>
        <style dangerouslySetInnerHTML={{
          __html: `
            html, body {
              background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #16213e 100%) !important;
              background-attachment: fixed !important;
              min-height: 100vh !important;
              color: white !important;
            }
            #__next, [data-nextjs-page-router-viewport] {
              background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #16213e 100%) !important;
              min-height: 100vh !important;
            }
          `
        }} />
      </head>
      <body className={`${inter.className} h-full antialiased`}>
        {children}
      </body>
    </html>
  );
}
