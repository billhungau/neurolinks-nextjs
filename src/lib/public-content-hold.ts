/** Public content withdrawn pending regulatory review. Private clinical routes are not affected. */
export function isWithdrawnPublicPath(input: string): boolean {
  let path: string;
  try { path = decodeURIComponent(new URL(input, "https://neurolinks.ca").pathname).toLowerCase(); }
  catch { return false; }
  path = path.replace(/\/+$/, "") || "/";
  if (path === "/ketamine-treatment-resistant-depression-nanaimo" || path === "/neurolinks-psychiatry-nanaimo-bc") return true;
  if (/^\/(insights|cms-media)\//.test(path) && /ketamine|esketamine|spravato/.test(path)) return true;
  if (/^\/(media|wp-content|cms-media|documents)\//.test(path)) {
    return /ketamine|esketamine|spravato|home-hero|neurolinks-hero-retouched|hero-treatment-modalities|physician[-_]referral[-_]form/.test(path)
      || path === "/media/og/home.jpg";
  }
  return false;
}
