import type { Metadata } from "next";
import "./globals.css";
import { ClerkProvider } from '@clerk/nextjs'; // 🔥 ADD THIS

export const metadata: Metadata = {
  title: "AVURAA ESSENTIALS",
  description: "Premium Modest Wear",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // 🔥 WRAP THE HTML IN CLERKPROVIDER
    <ClerkProvider>
      <html lang="en">
        <body>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
