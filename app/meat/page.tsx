"use client";
import Link from "next/link";

export default function MeatPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <div className="p-4 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Fresh Meat</h1>
        <div className="grid grid-cols-3 gap-4">
          <Link href="/meat/chicken" className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm text-center font-bold">Chicken</Link>
          <Link href="/mutton" className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm text-center font-bold">Mutton</Link>
          <Link href="/fish" className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm text-center font-bold">Fish</Link>
        </div>
      </div>
    </div>
  );
}
