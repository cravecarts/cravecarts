export function getAutoItemImage(itemName: string, category = ""): string {
  const q = (itemName + " " + category).toLowerCase();
  if (q.includes("biryani") || q.includes("pulao")) return "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&q=80";
  if (q.includes("paneer") || q.includes("thali") || q.includes("curry") || q.includes("dal")) return "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500&q=80";
  if (q.includes("samosa") || q.includes("chaat") || q.includes("kachori")) return "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500&q=80";
  if (q.includes("chowmein") || q.includes("noodle") || q.includes("momo") || q.includes("roll")) return "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&q=80";
  if (q.includes("sweet") || q.includes("rasgulla") || q.includes("gulab") || q.includes("ladoo") || q.includes("mithai")) return "https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?w=500&q=80";
  if (q.includes("cake") || q.includes("pastry") || q.includes("bakery")) return "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&q=80";
  if (q.includes("sting") || q.includes("jeera") || q.includes("cold") || q.includes("drink") || q.includes("pepsi") || q.includes("cola")) return "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&q=80";
  if (q.includes("medical") || q.includes("medicine") || q.includes("tablet") || q.includes("first aid")) return "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&q=80";
  if (q.includes("kirana") || q.includes("ration") || q.includes("rice") || q.includes("atta") || q.includes("oil")) return "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&q=80";
  return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&q=80";
}