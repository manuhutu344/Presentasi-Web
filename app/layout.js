import "./globals.css";

export const metadata = {
  title: "Presentasi UTS / UAS",
  description: "Ruang presentasi UTS/UAS daring dengan token, kamera, berbagi layar, dan tanya jawab."
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
