import './globals.css';

export const metadata = {
  title: 'Tangent — Operations',
  description: 'Field operations, inventory, and team management.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-body">{children}</body>
    </html>
  );
}
