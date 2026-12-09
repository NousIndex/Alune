// Folds Traditional Chinese characters to Simplified for search matching, so
// "租購" finds a song stored as "租购" (and vice versa).
//
// Deliberately character-by-character rather than OpenCC's phrase-aware
// converter: a phrase converter can render the same character differently
// depending on its neighbours, which would make a short query fold
// differently from the same characters inside a longer title or lyric line.
// Both the index and the query go through this, so they always agree.
//
// Only the TSCharacters table (~34 KB) is pulled in, not the full OpenCC
// bundle, so this is cheap enough to load with the app.
import TS_CHARACTERS from "opencc-js/dict/TSCharacters";

let map = null;
function charMap() {
  if (map) return map;
  map = new Map();
  for (const entry of TS_CHARACTERS.split("|")) {
    const [from, to] = entry.split(" ");
    if (from && to) map.set(from, to); // first candidate wins
  }
  return map;
}

const HAN_RE = /[㐀-鿿豈-﫿\u{20000}-\u{3134f}]/u;

export function foldHan(s) {
  if (!s || !HAN_RE.test(s)) return s || "";
  const m = charMap();
  let out = "";
  for (const ch of s) out += m.get(ch) ?? ch;
  return out;
}
