import "@fontsource-variable/inter/index.css";
import "./base.css";
import { origin } from "@/lib/url";

export const metadata = {
  metadataBase: new URL(origin),
  icons: { icon: "/images/logo.webp" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
