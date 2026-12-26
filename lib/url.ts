export const origin = new URL(process.env.SITE_URL || "http://localhost:3000").origin;
export const absolute = (path: string) => new URL(path, origin).href;
