"use client";
import React, { useState, useEffect } from 'react';

export default function DeliveryPartnerPortal() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    // Mocking auth check and initial task load
    setAuthorized(true);
    setTasks([
      { id: "d1", customer: "Amit", address: "Japla Market", shop: "Gupta Sweets", status: "pending" },
      { id: "d2", customer: "Sumit", address: "Hussainabad Colony", shop: "Amardeep Hotel", status: "pending" }
    ]);
  }, []);

  const updateStatus = (id: string, status: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  if (!authorized) return <div>Access Denied</div>;

  return (
    <div className="min-h-screen bg-slate-950 p-4 text-white">
      <h1 className="text-xl font-bold mb-4">Delivery Partner Portal</h1>
      <div className="space-y-4">
        {tasks.map(t => (
          <div key={t.id} className="p-4 border border-slate-700 rounded-xl bg-slate-900">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-lg">{t.shop}</p>
                <p className="text-sm text-slate-400">To: {t.customer} | {t.address}</p>
              </div>
              <span className="text-xs font-bold uppercase p-1 px-2 rounded bg-slate-800">{t.status}</span>
            </div>
            
            {t.status === 'pending' && (
              <div className="flex gap-2 mt-4">
                <button onClick={() => updateStatus(t.id, 'accepted')} className="flex-1 bg-emerald-600 py-2 rounded-lg font-bold">Accept</button>
                <button onClick={() => updateStatus(t.id, 'denied')} className="flex-1 bg-red-600 py-2 rounded-lg font-bold">Deny</button>
              </div>
            )}
            {t.status === 'accepted' && (
              <div className="flex gap-2 mt-4">
                <button onClick={() => updateStatus(t.id, 'picked')} className="flex-1 bg-amber-600 py-2 rounded-lg font-bold">Picked Up</button>
              </div>
            )}
            {t.status === 'picked' && (
              <div className="flex gap-2 mt-4">
                <button onClick={() => updateStatus(t.id, 'delivered')} className="flex-1 bg-blue-600 py-2 rounded-lg font-bold">Delivered</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
