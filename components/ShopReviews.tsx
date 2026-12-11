"use client";
import React, { useEffect, useState } from "react";

export interface ReviewEntry {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ShopReviewsProps {
  shopId: string;
  shopName?: string;
}

const DEFAULT_REVIEWS: ReviewEntry[] = [
  {
    id: "seed-1",
    userName: "Rahul Kumar",
    rating: 5,
    comment: "Bahut badhiya quality aur fast delivery in Japla!",
    createdAt: "2 days ago",
  },
  {
    id: "seed-2",
    userName: "Priya Singh",
    rating: 4,
    comment: "Fresh item mila aur packing bhi achhi thi.",
    createdAt: "5 days ago",
  },
];

export default function ShopReviews({ shopId, shopName }: ShopReviewsProps) {
  const storageKey = `crave_reviews_${shopId || "default"}`;
  const [reviews, setReviews] = useState<ReviewEntry[]>(DEFAULT_REVIEWS);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [userName, setUserName] = useState<string>("");
  const [comment, setComment] = useState<string>("");
  const [submittedMsg, setSubmittedMsg] = useState<string>("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setReviews(parsed);
        }
      }
      const acc = localStorage.getItem("crave_customer_account");
      if (acc) {
        const parsedAcc = JSON.parse(acc);
        if (parsedAcc?.name) setUserName(parsedAcc.name);
      }
    } catch {}
  }, [storageKey]);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "4.5";

  useEffect(() => {
    try {
      const summaryMap = JSON.parse(localStorage.getItem("crave_shop_ratings_map") || "{}");
      summaryMap[shopId] = { avg: avgRating, count: reviews.length };
      localStorage.setItem("crave_shop_ratings_map", JSON.stringify(summaryMap));
    } catch {}
  }, [shopId, avgRating, reviews.length]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;

    const newEntry: ReviewEntry = {
      id: `rev-${Date.now()}`,
      userName: userName.trim() || "Verified Customer",
      rating,
      comment: comment.trim(),
      createdAt: "Just now",
    };

    const updated = [newEntry, ...reviews];
    setReviews(updated);
    setComment("");
    setSubmittedMsg("Shukriya! Aapka review add ho gaya hai.");
    setTimeout(() => setSubmittedMsg(""), 3000);

    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {}
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg space-y-4">
      {/* Header with Live Average Rating */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-base font-extrabold text-white">
            Ratings &amp; Reviews {shopName ? `— ${shopName}` : ""}
          </h2>
          <p className="text-xs text-slate-400">
            Apna experience share karein taaki baaki customers ko help mile
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-1.5 text-white shadow">
          <span className="text-base font-black">{avgRating} ★</span>
          <span className="text-[11px] font-semibold opacity-90">
            ({reviews.length} reviews)
          </span>
        </div>
      </div>

      {/* Add Rating & Review Form */}
      <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300">Rate this shop:</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= (hoverRating || rating);
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className={`text-2xl leading-none transition transform hover:scale-110 ${
                    active ? "text-amber-400" : "text-slate-600"
                  }`}
                  aria-label={`Rate ${star} stars`}
                >
                  ★
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Aapka Naam (Optional)"
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
          />
          <input
            type="text"
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Khana, service ya delivery kaisi rahi? Review likhein..."
            className="sm:col-span-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          {submittedMsg ? (
            <span className="text-xs font-bold text-emerald-400">{submittedMsg}</span>
          ) : (
            <span className="text-[11px] text-slate-400">Selected: {rating} / 5 Stars</span>
          )}
          <button
            type="submit"
            className="rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-extrabold text-slate-950 transition"
          >
            Submit Review
          </button>
        </div>
      </form>

      {/* Customer Reviews List */}
      <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 flex items-start justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">{rev.userName}</span>
                <span className="rounded bg-emerald-600/90 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  {rev.rating} ★
                </span>
                <span className="text-[10px] text-slate-400">{rev.createdAt}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{rev.comment}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
