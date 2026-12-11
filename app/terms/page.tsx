import React from "react";
import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0B132B] text-white px-4 py-10">
      <div className="max-w-3xl mx-auto bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-cyan-400">Terms &amp; Conditions - CraveCarts</h1>
          <p className="text-xs text-slate-400 mt-1">Managed by G-raphy and team | Japla / Hussainabad (822116)</p>
        </div>

        <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
          <div className="bg-rose-950/45 border border-rose-500/40 rounded-xl p-4">
            <h2 className="font-bold text-rose-300 mb-1">1. Zero-Tolerance on Tobacco, Alcohol &amp; Illegal Items</h2>
            <p>
              CraveCarts par kisi bhi prakar ka <strong>cigarette, bidi, tobacco, gutkha, khaini, pan masala, vape, alcohol/sharab, drugs, ya kanooni roop se pratibandhit (illegal) padarth</strong> list karna, bechna, ya deliver karna sakht mana hai. Hamara automated system aise kisi bhi shabd ko turant block kar deta hai.
            </p>
          </div>

          <div className="bg-amber-950/35 border border-amber-500/40 rounded-xl p-4">
            <h2 className="font-bold text-amber-300 mb-1">2. Permanent Blacklist &amp; Zero Company Liability (Shopkeeper &amp; Delivery Boy)</h2>
            <p className="mb-2">
              Yeh kanoon aur niyam <strong>Dukaandar (Shopkeeper) aur Delivery Boy dono par samaan roop se lagu</strong> hote hain:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-200">
              <li>
                Yadi koi dukaandar website par normal saman dikha kar Delivery Boy se alag se cigarette, tobacco, alcohol, ya koi illegal padarth mangwata ya deliver karwata hai, to us dukan ko <strong>permanently BLACKLIST</strong> kar diya jayega.
              </li>
              <li>
                Yadi koi <strong>Delivery Boy khud apni marzi se</strong> (ya kisi ke kehne par) kisi bhi prakar ka illegal ya restricted padarth deliver karta hai, to us Delivery Boy ko bhi turant <strong>permanently BLACKLIST</strong> kar diya jayega.
              </li>
              <li>
                <strong>Company ki Koi Zimmedari Nahi (Zero Liability):</strong> Yadi koi delivery boy ya dukaandar kisi bhi illegal padarth ki delivery karta hai, to <strong>CraveCarts aur G-raphy team iski koi bhi zimmedari nahi legi</strong>. Aise mamle mein jo bhi police ya legal action hoga, uski poori zimmedari vyaktigat roop se <strong>sambandhit shopkeeper aur/ya delivery boy ke upar hogi</strong>.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-bold text-white mb-1">3. Admin Verification &amp; Platform Rights</h2>
            <p>
              Har nayi dukan aur delivery partner ka verification Admin ke adhikar mein hai. CraveCarts ko kisi bhi dukan ya rider ko <strong>Accept</strong>, <strong>Denied</strong>, ya niyam todne par bina kisi purva soochna ke <strong>Blacklist</strong> karne ka poora adhikar hai.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-white mb-1">4. Genuine Menu &amp; Hygiene</h2>
            <p>
              Dukaandar ko apne menu ke sahi daam (price) aur taaza/surakshit saman dena anivarya hai.
            </p>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-4 text-sm">
          <Link href="/partner-with-us" className="text-emerald-400 hover:underline">Back to Shop Registration</Link>
          <Link href="/delivery" className="text-cyan-400 hover:underline">Delivery Agency Portal</Link>
          <Link href="/" className="text-slate-400 hover:text-white">Home</Link>
        </div>
      </div>
    </div>
  );
}