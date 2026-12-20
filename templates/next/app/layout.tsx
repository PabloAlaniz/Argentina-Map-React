export const metadata = { title: "argentina-map-react · Next.js" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body style={{ maxWidth: 960, margin: "0 auto", font: "16px system-ui" }}>{children}</body>
    </html>
  );
}
