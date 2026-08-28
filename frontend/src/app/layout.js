import "./globals.css";
import NavBar from "@/components/NavBar";

export const metadata = {
  title: "Almoxarifado",
  description: "Sistema de gestão de empréstimos do almoxarifado escolar",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-neutral-50 font-sans">
        <NavBar />
        <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
