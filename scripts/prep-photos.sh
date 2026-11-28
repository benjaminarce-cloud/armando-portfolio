#!/usr/bin/env bash
#
# Resize the selected stills for Cloudinary.
#
# The masters run up to 7000×8756 / ~20 MB, well past what Cloudinary's free
# tier accepts and far past what the site ever serves. Everything is capped at
# a 2600px long edge at q88 — still oversized for the largest slot on the page,
# so Cloudinary's own f_auto,q_auto resizing has room to work from.
#
# The selection is deliberate: one or two frames per shoot, not whole galleries.
# Aspect ratios are left alone — the mix of 4:5, 3:2 and square is what makes
# the photo index read as a spread rather than a grid.
#
# Usage: scripts/prep-photos.sh [outdir]
#
# The hand-picked PHOTOS list reads the 2026 drop; the FOLDERS list reads whole
# shoots, each naming the drop it belongs to.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OLD="${SRC:-$ROOT/UPDATEDMANDOCONTENT}"
NEW="${NEW_SRC:-$ROOT/NEWCONTENT}"
NASCAR="${NASCAR_SRC:-$ROOT/NASCARCONTENT}"
SEPT="${SEPT_SRC:-$ROOT/media/september-2026}"
DEC="${DEC_SRC:-$ROOT/media/december-2026}"
ABOUT="${ABOUT_SRC:-$ROOT/media/img/about}"
OUT="${1:-$ROOT/build/media}"

mkdir -p "$OUT"

MAX=2600

# source-relative-path::slug
PHOTOS=(
  # Jaelan Phillips — Panthers signing
  "PICS/JAELAN PHILLIPS/jp-2.jpg::jaelan-phillips-jersey"
  "PICS/JAELAN PHILLIPS/1A7A4713.jpg::jaelan-phillips-signing"
  # Matthew Stafford — hospital visit essay
  "PICS/MATTHEW STAFFORD/1A7A8100-3.jpg::stafford-visit"
  "PICS/MATTHEW STAFFORD/1A7A9024.jpg::stafford-ball"
  # 35mm scans. The roll also held the media-day portrait that MISC PICS
  # delivers as syd.jpg at a larger size — see DUPLICATES.
  "PICS/000000010002 3.jpg::film-tunnel"
  # Grad portraits
  "PICS/1A7A0607-2.jpg::grad-hepner"
  "PICS/1A7A6054.jpg::grad-champagne"
  # JUUN
  "PICS/1A7A1891-2.jpg::juun-can"
  "PICS/1A7A1178.jpg::juun-court"
  # Aztec basketball portraits
  "PICS/1A7A4152.jpg::aztec-hood"
  "PICS/1A7A5070.jpg::aztec-profile"
  # Weight room
  "PICS/1A7A5797.jpg::weights-plate"
  "PICS/1A7A5816.jpg::weights-rope"
  # Studio
  "PICS/1A7A9120.jpg::studio-football"
  # Coast
  "PICS/1A7A0058-2.jpg::coast-portrait"
  # Campus
  "PICS/1A7A4535.jpg::campus-walk"
  # Game night
  "PICS/1A7A6586.jpg::game-night"
  # Community visit
  "PICS/1A7A2039 2.jpg::community-visit"
  # Camp
  "PICS/1A7A6067.jpg::camp-ball"

  # Him. These are the only personal frames that stay, and they only run on /me.
  "PERSONAL/000000010010 2.jpg::me-portrait-shoot"
  "PERSONAL/000000010013-3-2.jpg::me-monitor"
  "PERSONAL/20260312_mbb_mwc_sdsu_v_csu_dtuskan_00171.jpg::me-locker-room"
  "PERSONAL/20260313_mbb_mwc_sdsu_v_newmexico_dtuskan_00006.jpg::me-tunnel"
  "PERSONAL/Photo Dec 31 2004, 11 00 00 PM.jpg::me-rig"
  "PERSONAL/Photo Jun 05 2026, 11 09 35 AM.jpg::me-ncaa"
)

# -----------------------------------------------------------------------
# Whole shoots, from the August drop.
#
# The list above is a hand-picked frame per slug, which is the right shape
# when the site shows one or two pictures per shoot. The project pages show
# the shoot, so these folders come across wholesale — a hundred-odd frames
# that nobody wants to name one at a time.
#
# The slug is derived from the master's own filename rather than from a
# counter, so adding or dropping one frame never renumbers the rest and every
# slug on the site can be traced back to the file it came from:
#
#   GRAD PICS/1A7A0438.jpg  ->  grad-1a7a0438.jpg
#
# root :: folder :: slug prefix
#
# A folder of "." is the root itself, for a drop that arrives flat rather than
# in named shoots.
FOLDERS=(
  "NEW::GRAD PICS::grad"
  "NEW::JAELAN PHILLIPS::jaelan"
  "NEW::MATTHEW STAFFORD PICS::stafford"
  "NEW::EXTRA BASKETBALL PICS::bball"
  "NEW::MISC PICS::locker"
  "NASCAR::.::nascar"
  # 35mm, from practice — posted as "Tecs on Film".
  "SEPT::AUG 6::tecs"
  # The December drop's "about me page, more BTS" folder: him on the job, for
  # the BTS journal. The one HEIC in it is converted to a .jpg beside it first
  # (sips -s format jpeg), since this only reads jpgs.
  "DEC::ABOUT ME PAGE MORE BTS ETC::bts"
)

# Single frames from the old about page (media/img/about) that show him at
# work. That folder is mostly family photographs from his childhood; those are
# his to publish, not ours, so only the set, studio and arena frames are here.
PICKS=(
  "ABOUT::about-1.jpg::bts-about-1"     # crouched on the NBA logo, center court
  "ABOUT::about-2.jpg::bts-about-2"     # studio, with a player on the riser
  "ABOUT::about-3.jpg::bts-about-3"     # shooting a player in a #40 jersey
  "ABOUT::about-20.jpg::bts-about-20"   # dark studio, a boxer on set
  "ABOUT::about-21.jpg::bts-about-21"   # the cliffs, with a player
  "ABOUT::about-23.jpg::bts-about-23"   # March Madness, the whole crew on the floor
  "ABOUT::about-24.jpg::bts-about-24"   # the red tunnel, The Road Starts Here
  "ABOUT::about-25.jpg::bts-about-25"   # night shoot, a player and camera
  "ABOUT::about-28.jpg::bts-about-28"   # two operators courtside, black and white
  "ABOUT::about-30.jpg::bts-about-30"   # a lit field at night
  "ABOUT::about-31.jpg::bts-about-31"   # the lacrosse portrait
  "ABOUT::about-33.jpg::bts-about-33"   # white backdrop, media day
  "ABOUT::about-35.jpg::bts-about-35"   # white backdrop, the team
)

# Frames that are already on the site under a curated slug from the list
# above. Without this they would go up a second time under a folder slug and
# show twice on the page. Matched on basename, within their own folder.
ALREADY_LIVE=(
  "EXTRA BASKETBALL PICS/1A7A0058-2.jpg"   # coast-portrait
  "EXTRA BASKETBALL PICS/1A7A0607-2.jpg"   # grad-hepner
  "EXTRA BASKETBALL PICS/1A7A2039 2.jpg"   # community-visit
  "EXTRA BASKETBALL PICS/1A7A6054.jpg"     # grad-champagne
  "EXTRA BASKETBALL PICS/1A7A6586.jpg"     # game-night
  "EXTRA BASKETBALL PICS/1A7A9120.jpg"     # studio-football
  "JAELAN PHILLIPS/jp-2.jpg"               # jaelan-phillips-jersey
  "JAELAN PHILLIPS/1A7A4713.jpg"           # jaelan-phillips-signing
  "MATTHEW STAFFORD PICS/1A7A8100-3.jpg"   # stafford-visit
  "MATTHEW STAFFORD PICS/1A7A9024.jpg"     # stafford-ball
  "MISC PICS/1A7A5070.jpg"                 # aztec-profile
  # Byte-identical to the frame the 2026 drop delivered — both drops carried
  # the same scan under the same lab filename, so it built twice under two
  # slugs and showed twice in 35mm.
  "MISC PICS/000000010002 3.jpg"           # film-tunnel
)

# Frames the drop delivered twice over. Unlike the graded variants these do not
# announce themselves in the filename, so they are named here: the portrait
# arrived once clean and once with the role burned across it as a social card,
# and the paddock wide arrived twice a few degrees apart.
DUPLICATES=(
  "./nascar.JPG"          # same frame as 000000010025 5.jpg, with text over it
  "./IMG_7085 6.JPG"      # same paddock wide as IMG_7085 5.JPG
  # The signed-jersey frame, which the 2026 drop already delivers as jp-2.jpg
  # and the site shows as jaelan-phillips-jersey.
  "JAELAN PHILLIPS/jp.jpg"
  # The same profile against the hospital wall as 1A7A7509.jpg, re-exported.
  "MATTHEW STAFFORD PICS/4.jpg"
  # The carousel's opening card: 000000010029 with the title and a swipe cue
  # laid over it.
  "AUG 6/TECS.jpg"
)

# Suffixed files that are not grades. Two scans from different rolls can carry
# the same lab number: 000000010033 in the December folder is the huddle, and
# 000000010033-2 is a different frame — him in a studio — not a re-grade of it.
DISTINCT=(
  "ABOUT ME PAGE MORE BTS ETC/000000010033-2.jpg"
)

is_distinct() {
  local rel="$1" entry
  for entry in "${DISTINCT[@]}"; do
    [[ "$entry" == "$rel" ]] && return 0
  done
  return 1
}

# Scans come back from the lab all landscape and carry no orientation tag, so
# -auto-orient has nothing to go on. The portraits shot upright are turned by
# hand. Degrees clockwise.
ROTATE=(
  "AUG 6/000000010023.jpg::90"
  "AUG 6/000000010024.jpg::90"
  "AUG 6/000000010025.jpg::90"
  "AUG 6/000000010028.jpg::90"
  "AUG 6/000000010033.jpg::90"
)

rotation_for() {
  local rel="$1" entry
  for entry in "${ROTATE[@]}"; do
    if [[ "${entry%%::*}" == "$rel" ]]; then
      echo "${entry##*::}"
      return
    fi
  done
  echo 0
}

is_duplicate() {
  local rel="$1" entry
  for entry in "${DUPLICATES[@]}"; do
    [[ "$entry" == "$rel" ]] && return 0
  done
  return 1
}

is_live() {
  local rel="$1" entry
  for entry in "${ALREADY_LIVE[@]}"; do
    [[ "$entry" == "$rel" ]] && return 0
  done
  return 1
}

# A frame delivered more than once is delivered as grades, not as crops:
# 1A7A0438.jpg is the colour master, -2 a warmer pass, -3 black and white.
# The colour master is the one the site runs, so a suffixed file is kept only
# when the frame it belongs to has no unsuffixed version of its own.
is_alternate_grade() {
  local dir="$1" base="$2" stem
  [[ "$base" =~ ^(.*)-[0-9]+$ ]] || return 1
  stem="${BASH_REMATCH[1]}"
  [[ -f "$dir/$stem.jpg" || -f "$dir/$stem.JPG" ]]
}

slugify() { # basename -> lowercase, anything not a letter or digit becomes a dash
  # -E because this also has to run under BSD sed, where \+ is a literal plus
  # and the run would silently pass spaces straight through into the filename.
  echo "$1" | tr '[:upper:]' '[:lower:]' | sed -E -e 's/[^a-z0-9]+/-/g' -e 's/^-//' -e 's/-$//'
}

resize() { # $1 = source file, $2 = slug, $3 = optional clockwise rotation
  magick "$1" \
    -auto-orient \
    -rotate "${3:-0}" \
    -resize "${MAX}x${MAX}>" \
    -strip \
    -quality 88 \
    -interlace Plane \
    "$OUT/$2.jpg"
}

# ONLY="bts" runs just the folders and picks whose prefix starts with it, and
# skips the hand-picked list — for adding a drop without rebuilding the rest.
only() { [[ -z "${ONLY:-}" || "$1" == "$ONLY"* ]]; }

for entry in "${PHOTOS[@]}"; do
  [[ -n "${ONLY:-}" ]] && break
  rel="${entry%%::*}"
  slug="${entry##*::}"
  in="$OLD/$rel"

  if [[ ! -f "$in" ]]; then
    echo "!! missing: $rel" >&2
    continue
  fi

  resize "$in" "$slug"
  echo "==> $slug"
done

for entry in "${FOLDERS[@]}"; do
  root="${entry%%::*}"
  prefix="${entry##*::}"
  folder="${entry#*::}"
  folder="${folder%::*}"

  case "$root" in
    NEW) dir="$NEW/$folder" ;;
    NASCAR) dir="$NASCAR/$folder" ;;
    SEPT) dir="$SEPT/$folder" ;;
    DEC) dir="$DEC/$folder" ;;
    *) echo "!! unknown root '$root' for $prefix" >&2; continue ;;
  esac

  only "$prefix" || continue

  if [[ ! -d "$dir" ]]; then
    echo "!! missing folder: $folder" >&2
    continue
  fi

  kept=0
  skipped=0

  # A plain glob, sorted, so the run is the same every time.
  while IFS= read -r -d '' file; do
    base="$(basename "$file")"
    base="${base%.*}"

    rel="$folder/$(basename "$file")"
    if is_live "$rel" || is_duplicate "$rel" ||
       { ! is_distinct "$rel" && is_alternate_grade "$dir" "$base"; }; then
      skipped=$((skipped + 1))
      continue
    fi

    resize "$file" "$prefix-$(slugify "$base")" "$(rotation_for "$rel")"
    kept=$((kept + 1))
    # -iname, and the extension stripped by pattern rather than by suffix,
    # because a drop can arrive with .JPG as readily as .jpg.
  done < <(find "$dir" -maxdepth 1 -iname '*.jpg' -print0 | sort -z)

  echo "==> $folder: $kept frames ($skipped skipped)"
done

for entry in "${PICKS[@]}"; do
  root="${entry%%::*}"
  slug="${entry##*::}"
  rel="${entry#*::}"
  rel="${rel%::*}"

  case "$root" in
    ABOUT) in="$ABOUT/$rel" ;;
    *) echo "!! unknown root '$root' for $slug" >&2; continue ;;
  esac

  only "$slug" || continue

  if [[ ! -f "$in" ]]; then
    echo "!! missing: $rel" >&2
    continue
  fi

  resize "$in" "$slug"
  echo "==> $slug"
done

echo
echo "done -> $OUT"
