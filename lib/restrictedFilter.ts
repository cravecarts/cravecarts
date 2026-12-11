const RESTRICTED_KEYWORDS = [
  "cigarette", "cigar", "bidi", "tobacco", "gutkha", "gutka", "khaini", "zarda",
  "pan masala", "paan masala", "vape", "hookah", "e-cigarette", "nicotine",
  "ganja", "weed", "marijuana", "charas", "opium", "heroine", "cocaine", "drug", "drugs",
  "liquor", "alcohol", "beer", "wine", "whisky", "whiskey", "rum", "vodka", "daru", "sharaab", "sharab",
  "weapon", "gun", "knife", "explosive", "firecracker", "patakha", "illegal"
];

export function findRestrictedWord(input: string): string | null {
  const normalized = String(input || "")
    .toLowerCase()
    .replace(/[@01345$!]/g, (ch) => ({ "@": "a", "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "$": "s", "!": "i" }[ch] || ch))
    .replace(/[^a-z0-9\s]/g, " ");

  for (const word of RESTRICTED_KEYWORDS) {
    const regex = new RegExp(`\\b${word}\\b`, "i");
    if (regex.test(normalized) || normalized.includes(word)) {
      return word.toUpperCase();
    }
  }
  return null;
}