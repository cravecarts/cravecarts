import GlobalCartDrawer from "@/components/GlobalCartDrawer";
import SupabaseShopsBridge from "@/components/SupabaseShopsBridge";
import ThreeLineMenuDrawer from "@/components/ThreeLineMenuDrawer";
import RouteThemeSync from "@/components/RouteThemeSync";
import BottomNavigation from "@/components/BottomNavigation";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CraveCarts | Japla's Favorite Delivery App",
  description: "Order food, sweets, medicines, and groceries in Japla (822116).",
  manifest: "/manifest.json",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <SupabaseShopsBridge />
        <RouteThemeSync />
        <ThreeLineMenuDrawer />
        <GlobalCartDrawer />
        <Toaster position="top-center" toastOptions={{ duration: 1200, style: { fontSize: "13px", padding: "8px 14px" } }} />
        <Header />
        <main className="flex-grow pb-20 md:pb-0">
          {children}
        </main>
        <Footer />
        <BottomNavigation />

        {/* Service Worker Registration Script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(
                    function(registration) {
                      console.log('ServiceWorker registration successful');
                    },
                    function(err) {
                      console.log('ServiceWorker registration failed: ', err);
                    }
                  );
                });
              }
            `,
          }}
        />
        <script id="crave-sw-cleanup" dangerouslySetInnerHTML={{ __html: "if('serviceWorker' in navigator){navigator.serviceWorker.getRegistrations().then(r=>r.forEach(reg=>reg.update()));}" }} />
</body>
    </html>
  );
}
