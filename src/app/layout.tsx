import type { Metadata } from "next";
import { Space_Grotesk, Syne } from "next/font/google";
import { cookies } from "next/headers";
import { SiteHeader } from "@/components/site-header";
import { DEFAULT_EVENT } from "@/lib/event";
import { getActiveEvent } from "@/lib/event-store";
import { getAuth0 } from "@/lib/auth0";
import "./globals.css";

const display = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const body = Space_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: DEFAULT_EVENT.brand,
    template: `%s · ${DEFAULT_EVENT.brand}`,
  },
  description: `${DEFAULT_EVENT.blurb} ${DEFAULT_EVENT.meetingPoint}, ${DEFAULT_EVENT.distance}.`,
  icons: {
    icon: "/mark.jpg",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await cookies();
  const [session, event] = await Promise.all([
    getAuth0().getSession(),
    getActiveEvent(),
  ]);

  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#07070a] text-zinc-50">
        <SiteHeader user={session?.user ?? null} brand={event.brand} />
        {children}
      </body>
    </html>
  );
}
