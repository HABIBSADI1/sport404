// Shared licence and quality filters for Wikimedia Commons photos (art-refs and photos-recover).
export const FREE = /^(public domain|pd[\w .-]*|cc0(?: [\d.]+)?|cc by(?:-sa)?(?: [\d.]+)?)$/i;
// Titles that are almost never useful as a pose/composition reference.
export const JUNK =
  /(logo|map|flag|stamp|poster|diagram|coat of arms|signature|icon|banner|screenshot|chart|plan of|watermark|sign|label|ticket|menu|book cover)/i;
// Photo agencies and sources that put a watermark or overlay on most images.
export const WATERMARK_SOURCE =
  /avash|fooroogh|getty|shutterstock|alamy|istock|reuters|afp|associated press|press association|ap photo|wire ?image|dreamstime|123rf|depositphotos/i;
