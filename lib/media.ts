/**
 * Cloudinary URL builders.
 *
 * Everything from the 2026 drop is uploaded under the `mando/` folder by
 * scripts/upload.js, so the public id is just the slug. A couple of assets
 * predate that folder and carry their original ids — those pass through here
 * unchanged by starting with a slash-free absolute id.
 */

const CLOUD = "dzjcndphq";

/**
 * Set NEXT_PUBLIC_LOCAL_MEDIA=1 to read from public/mando instead of the CDN.
 * Symlink public/mando at build/media and the whole site runs off the local
 * transcodes — useful for judging a layout before anything is uploaded.
 */
const LOCAL = process.env.NEXT_PUBLIC_LOCAL_MEDIA === "1";

/**
 * `crop` is a relative Cloudinary crop that runs before everything else, for
 * masters that carry black bars inside their frame (see `Clip.crop`). Being
 * relative, the same crop fits the 1080 film, the 720 preview and the poster.
 */
const base = (kind: "video" | "image", transform: string, id: string, crop?: string) =>
  LOCAL
    ? `/${id.replace(/^v\d+\//, "")}` // local files carry no Cloudinary version
    : `https://res.cloudinary.com/${CLOUD}/${kind}/upload/${crop ? `${crop}/` : ""}${transform}/${id}`;

/**
 * The film itself, the one that plays on click: Cloudinary's highest automatic
 * quality. `heavy` is for the few masters that come out too big to play without
 * stalling at that setting, which get the standard one instead.
 */
export const filmUrl = (id: string, crop?: string, heavy = false) =>
  base("video", heavy ? "f_auto,q_auto" : "f_auto,q_auto:best", `${id}.mp4`, crop);

/** The muted loop that plays under the cursor. Small on purpose. */
export const previewUrl = (id: string, crop?: string) =>
  base("video", "f_auto,q_auto:eco,w_720", `${id}.mp4`, crop);

/**
 * The full-screen opener.
 *
 * Deliberately not `filmUrl`. The hero is a muted, cover-cropped background
 * that starts downloading before anything else on the site, and at full quality
 * Cloudinary hands back 30 MB for it. Capped at 1600 and at `q_auto:eco` it is
 * 16.5 MB for a picture nobody is inspecting — it is moving, it is cropped on
 * every axis, and half of it is off-screen. A film you actually sit and watch
 * still goes through `filmUrl` at full quality.
 */
export const heroUrl = (id: string, crop?: string) =>
  base("video", "f_auto,q_auto:eco,w_1600", `${id}.mp4`, crop);

/**
 * Adaptive streaming (HLS) for the full-screen reel: Cloudinary cuts the film
 * into a ladder of qualities on request, and the player picks one per segment
 * for the connection it has — the thing that keeps a full-screen film sharp
 * without a 30 MB download first.
 */
export const streamUrl = (id: string, crop?: string) =>
  base("video", "sp_auto", `${id}.m3u8`, crop);

/** A still. `w` caps the delivered width so the grid never pulls a 2600px file. */
export const imageUrl = (id: string, w = 1400, crop?: string) =>
  base("image", `f_auto,q_auto,w_${w},c_limit`, `${id}.jpg`, crop);

/**
 * A square thumbnail for the opener's board, cropped around whatever Cloudinary
 * finds is the subject. Small, since the board loads on every visit.
 */
export const thumbUrl = (id: string, crop?: string) =>
  base("image", "f_auto,q_auto,c_fill,g_auto,w_320,h_320", `${id}.jpg`, crop);
