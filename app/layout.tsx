import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: "Alzheimer's Voice Companion",
  description: 'Calm voice companion for memory aids and reminders.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
