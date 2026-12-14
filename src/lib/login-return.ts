export const CONSOLE_RETURN_HEADER = "x-authfa-console-return";

export function safeNext(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u0020\u007f]/.test(value)) return "/";
  try {
    const url = new URL(value, "https://console.invalid");
    const pathname = decodeURIComponent(url.pathname);
    if (url.origin !== "https://console.invalid" || pathname.startsWith("/login") || pathname.includes("\\") || pathname.startsWith("//")) return "/";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}

export function loginHref(next: string, error?: string) {
  const params = new URLSearchParams({ next: safeNext(next) });
  if (error) params.set("error", error);
  return `/login?${params.toString()}`;
}
