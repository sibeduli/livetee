import { Geist, Geist_Mono, Inter, Noto_Sans, Nunito_Sans, Public_Sans } from "next/font/google";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

// Not preloaded: a browser only downloads the font that the site really uses.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", preload: false });
const notoSans = Noto_Sans({ subsets: ["latin"], variable: "--font-noto-sans", preload: false });
const nunitoSans = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito-sans", preload: false });
const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-public-sans", preload: false });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", preload: false });

export const fontVars = [geist, inter, notoSans, nunitoSans, publicSans, geistMono]
  .map((font) => font.variable)
  .join(" ");
