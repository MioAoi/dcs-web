import type { Metadata } from "next";
import "./globals.css";
import localFont from "next/font/local";
import type { Viewport } from "next";

export const metadata: Metadata = {
    title: "直流会馆网页端",
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="zh-CN"
            className={`${latinFont.variable} ${codeFont.variable}`}
        >
            <body><main className="bg"/>{children}</body>
        </html>
    );
}

const latinFont = localFont({
    src: [
        { path: "./fonts/xgf.woff2", weight: "normal", style: "normal" },
        { path: "./fonts/xgf_B.woff2", weight: "bold", style: "normal" },
    ],
    variable: "--font-latin",
    display: "swap",
});

const codeFont = localFont({
    src: [
        { path: "./fonts/UbuntuSansMono-Bold-latin-minimal.woff2", style: "normal" },
    ],
    variable: "--font-code",
    display: "swap",
});
