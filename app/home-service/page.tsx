"use client";
import { useState } from "react";
import HomeServiceForm from "@/components/HomeServiceForm";
import GpsLocationPin from "@/components/GpsLocationPin";
import InstallAppButton from "@/components/InstallAppButton";

type Provider = {
  id: string;
  name: string;
  phone: string;
  area: string;
};

const SERVICES = ["Electrician", "Plumber", "AC repair", "Washing machine repair", "Compounder", "Nurse", "Doctor"];

const PROVIDERS: Record<string, Provider[]> = {
  Electrician: [
    { id: "e1", name: "Ravi Kumar", phone: "+91 98765 43210", area: "Japla" },
    { id: "e2", name: "Sunil Yadav", phone: "+91 91234 56789", area: "Hussainabad" },
  ],
  Plumber: [
    { id: "p1", name: "Manoj Singh", phone: "+91 99887 76543", area: "Japla" },
    { id: "p2", name: "Imran Ali", phone: "+91 90123 45678", area: "Hussainabad" },
  ],
  "AC repair": [
    { id: "ac1", name: "Rajesh Verma", phone: "+91 98123 45670", area: "Japla" },
    { id: "ac2", name: "Deepak Singh", phone: "+91 97654 32109", area: "Hussainabad" },
  ],
  "Washing machine repair": [
    { id: "w1", name: "Sanjay Das", phone: "+91 96456 78230", area: "Japla" },
    { id: "w2", name: "Amit Kumar", phone: "+91 93456 78231", area: "Hussainabad" },
  ],
  Compounder: [
    { id: "c1", name: "Mohan Kumar", phone: "+91 92456 78232", area: "Japla" },
    { id: "c2", name: "Vijay Singh", phone: "+91 91456 78233", area: "Hussainabad" },
  ],
  Nurse: [
    { id: "n1", name: "Kamal Devi", phone: "+91 88456 78234", area: "Japla" },
  ],
  Doctor: [
    { id: "d1", name: "Dr. Suresh Mahato", phone: "+91 88456 78235", area: "Japla" },
  ],
};

function maskPhone(phone: string) {
  return phone.replace(/\d(?=\d{4})/g, "•");
}

export default function HomeServicePage() {
  const [tab, setTab] = useState<string>("Electrician");
  const [booked, setBooked] = useState<Record<string, boolean>>({});
  const [issue, setIssue] = useState("");
  const [msg, setMsg] = useState("");
  const [bookingStatus, setBookingStatus] = useState<Record<string, string>>({});
  const [pin, setPin] = useState<{ mapsUrl: string; coordsText: string } | null>(null);

  const providers = PROVIDERS[tab] || [];

  const placeBooking = (id: string) => {
    setBooked((prev) => ({ ...prev, [id]: true }));
    setBookingStatus((prev) => ({ ...prev, [id]: "pending" }));
    setMsg(`Booking placed for ${id}. Phone number revealed below.`);
  };

  const revealPhone = (id: string) => {
    setBookingStatus((prev) => ({ ...prev, [id]: "accepted" }));
    setMsg(`Booking accepted for ${id}. Phone number revealed below.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <div className="p-4 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Home Services (Japla / Hussainabad 822116)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Book Electrician, Plumber, AC repair, Washing machine repair, Compounder, Nurse &amp; Doctor. Phone numbers stay masked until the booking is accepted.</p>
        </div>

        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {SERVICES.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap ${tab === t ? "bg-cyan-600 text-white" : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"}`}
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
            const isBooked = Boolean(booked[p.id]);
            const status = bookingStatus[p.id] || "";
            return (
              <div key={p.id} className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{p.name}</div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">{p.area}</div>
                    <div className="mt-2 font-mono text-sm">
                      {status === "accepted" || isBooked ? (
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
                      Book
                    </button>
                  )}
                  {isBooked && (
                    <span className="text-xs font-bold text-green-600 dark:text-green-400">{status === "accepted" ? "Accepted" : "Pending"}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6">
          <GpsLocationPin onPinLocation={(mapsUrl, coordsText) => setPin({ mapsUrl, coordsText })} />
          {pin && (
            <div className="mt-2 rounded-xl border border-cyan-500/30 bg-cyan-950/50 p-3 text-xs">
              <p className="font-bold text-cyan-300">Customer Pinned Location</p>
              <p className="text-slate-300">Lat, Long: {pin.coordsText}</p>
              <a href={pin.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline font-semibold">
                Open in Google Maps
              </a>
            </div>
          )}
          <HomeServiceForm type={tab as "Plumber" | "Electrician"} />
        </div>

        <div className="mt-4">
          <InstallAppButton />
        </div>
      </div>
    </div>
  );
}
