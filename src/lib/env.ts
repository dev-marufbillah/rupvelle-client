/**
 * Client-safe environment access.
 * Only NEXT_PUBLIC_* variables may be used here. Never import server secrets into the client app.
 */
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "https://rupvelle-server.vercel.app";

export const env = {
  apiUrl: apiUrl.replace(/\/+$/, ""),
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://rupvelle.vercel.app",
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "",
} as const;
