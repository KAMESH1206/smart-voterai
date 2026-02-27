import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "Smart Voting System",
  description: "AI Powered Secure Online Voting System",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
