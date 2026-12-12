"use client";
import { useState } from "react";
import HomeServiceForm from "@/components/HomeServiceForm";

type Provider = {
  id: string;
  name: string;
  phone: string;
  area: string;
};

const ELECTRICIANS: Provider[] = [
  { id: "e1", name: "Ravi Kumar", phone: "+91 98765 43210", area: "Japla" },
  { id: "e2", name: "Sunil Yadav", phone: "+91 91234 56789", area: "Hussainabad" },
];

const PLUMBERS: Provider[] = [
  { id: "p1", name: "Manoj Singh", phone: "+91 99887 76543", area: "Japla" },
  { id: "p2", name: "Imran Ali", phone: "+91 90123 45678", area: "Hussainabad" },
];

function maskPhone(phone: string) {
  return phone.replace(/\d(?=\d{4})/g, "•");
}

export default function HomeServicePage() {
  const [tab, setTab] = useState<"Electrician" | "Plumber">("Electrician");
  const [booked, setBooked] = useState<Record<string, boolean>>({});
  const [issue, setIssue] = useState("");
  const [msg, setMsg] = useState("");

  const providers = tab === "Electrician" ? ELECTRICIANS : PLUMBERS;

  const placeBooking = (id: string) => {
    setBooked((prev) => ({ ...prev, [id]: true }));
    setMsg(`Booking placed for ${id}. Phone number revealed below.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <div className="p-4 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Home Services (Japla / Hussainabad 822116)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Book Electrician or Plumber. Phone numbers stay masked until you place a booking.</p>
        </div>

        <div className="flex gap-2 mb-4">
          {(["Electrician", "Plumber"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg font-semibold ${tab === t ? "bg-cyan-600 text-white" : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mb-4">
          <input
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            placeholder="Quick issue description"
            className="w-full border p-2 rounded dark:bg-slate-800 dark:text-white dark:border-slate-700"
          />
        </div>

        {msg && <p className="text-sm font-semibold text-green-600 dark:text-green-400 mb-4">{msg}</p>}

        <div className="grid gap-3">
          {providers.map((p) => {
            const isBooked = booked[p.id];
            return (
              <div key={p.id} className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{p.name}</div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">{p.area}</div>
                    <div className="mt-2 font-mono text-sm">
                      {isBooked ? (
                        <span className="text-green-600 dark:text-green-400">{p.phone}</span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">{maskPhone(p.phone)}</span>
                      )}
                    </div>
                  </div>
                  {!isBooked && (
                    <button
                      onClick={() => placeBooking(p.id)}
                      className="bg-cyan-600 text-white px-4 py-2 rounded-lg font-semibold"
                    >
                      Book / Order
                    </button>
                  )}
                  {isBooked && (
                    <span className="text-xs font-bold text-green-600 dark:text-green-400">Booked</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6">
          <HomeServiceForm type={tab} />
        </div>
      </div>
    </div>
  );
}
