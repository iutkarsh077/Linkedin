import "./globals.css";
import { CareerChatbot } from "@/components/chat/CareerChatbot";

export const metadata = {
  title: "LinkedIn",
  description: "Your professional community",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">
        {children}
        <CareerChatbot />
      </body>
    </html>
  );
}
