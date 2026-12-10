export function asset(path: string): string {
  const base = import.meta.env.BASE_URL ?? '/';
  return `${base}${path}`.replace(/([^:])\/{2,}/g, '$1/');
}

export function iconUrl(slug: string, size: 256 | 448 = 256): string {
  return asset(`assets/icons/${slug}-${size}.webp`);
}

export function photoUrl(src: string): string {
  return asset(src);
}

export function logoUrl(): string {
  return asset('assets/logo.png');
}
