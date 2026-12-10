'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { INITIAL_SHOPS, INITIAL_ADMIN_SETTINGS } from '@/lib/mockStore';
import { ShieldAlert, Users, Store, DollarSign, ExternalLink, Settings, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminDashboard() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shops, setShops] = useState(INITIAL_SHOPS);
  const [upiSettings, setUpiSettings] = useState(INITIAL_ADMIN_SETTINGS);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (email !== 'support.cravecarts@gmail.com') {
        setError('Invalid Super Admin credentials.');
        toast.error('Invalid Super Admin credentials.');
        return;
      }
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError) {
        const msg = authError.message || 'Login failed.';
        setError(msg);
        toast.error(msg);
        return;
      }
      if (!data?.session) {
        setError('Login failed: no session returned.');
        toast.error('Login failed: no session returned.');
        return;
      }
      setIsAuthorized(true);
      toast.success('Admin authorized!');
    } catch (err: any) {
      const msg = err?.message || 'Unexpected error during login.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const calculateCommission = (count: number, limit: number) => {
    if (count <= limit) return 0;
    return (count - limit) * upiSettings.commission_per_order;
  };

  const toggleShopActive = (id: string) => {
    setShops(prev => prev.map(s => s.id === id ? { ...s, is_active: !s.is_active } : s));
  };

  if (!isAuthorized) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-md">
        <div className="card p-8 bg-slate-900 border-red-900/30">
          <div className="text-center mb-6">
            <ShieldAlert size={48} className="text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white">Super Admin</h1>
            <p className="text-slate-400 text-xs mt-1">Authorized Access Only</p>
          </div>
          <form onSubmit={handleAdminLogin} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 bg-red-950/60 border border-red-700 text-red-300 text-sm rounded-lg p-3">
                <AlertCircle size={18} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <input
              type="email"
              placeholder="Admin Email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
            />
            <input
              type="password"
              placeholder="Admin Password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition-colors"
            >
              {loading ? 'Signing in…' : 'Access Admin Panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">Admin Control Panel</h1>
        <div className="bg-slate-800 p-2 rounded-lg text-xs text-slate-400">Logged in as {email}</div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <div className="card p-5 border-cyan-900/50">
          <p className="text-xs text-slate-400 uppercase font-bold mb-1">Total Shops</p>
          <div className="flex justify-between items-end">
            <span className="text-3xl font-bold text-white">{shops.length}</span>
            <Store className="text-cyan-500" size={24} />
          </div>
        </div>
        <div className="card p-5 border-emerald-900/50">
          <p className="text-xs text-slate-400 uppercase font-bold mb-1">Total Orders</p>
          <div className="flex justify-between items-end">
            <span className="text-3xl font-bold text-white">
              {shops.reduce((sum, s) => sum + s.completed_orders_count, 0)}
            </span>
            <CheckCircle2 className="text-emerald-500" size={24} />
          </div>
        </div>
        <div className="card p-5 border-amber-900/50">
          <p className="text-xs text-slate-400 uppercase font-bold mb-1">Net Commission</p>
          <div className="flex justify-between items-end">
            <span className="text-3xl font-bold text-white">
              ₹{shops.reduce((sum, s) => sum + calculateCommission(s.completed_orders_count, s.free_trial_limit), 0)}
            </span>
            <DollarSign className="text-amber-500" size={24} />
          </div>
        </div>
        <div className="card p-5 border-blue-900/50">
          <p className="text-xs text-slate-400 uppercase font-bold mb-1">Active UPI ID</p>
          <div className="flex justify-between items-end">
            <span className="text-sm font-bold text-white truncate max-w-[120px]">{upiSettings.upi_id}</span>
            <Settings className="text-blue-500" size={20} />
          </div>
        </div>
      </div>

      {/* Shop Management Table */}
      <div className="card bg-slate-900 border-slate-800 overflow-hidden mb-12">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Manage Shops & Commission</h2>
          <button className="bg-cyan-600 text-white px-4 py-2 rounded-lg text-sm font-bold">+ Add New Shop</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950 text-xs text-slate-400 uppercase">
              <tr>
                <th className="px-6 py-4">Shop Name</th>
                <th className="px-6 py-4 text-center">Orders</th>
                <th className="px-6 py-4 text-center">Free Trial</th>
                <th className="px-6 py-4 text-center">Commission (₹10)</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {shops.map(shop => {
                const commission = calculateCommission(shop.completed_orders_count, shop.free_trial_limit);
                return (
                  <tr key={shop.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-white">{shop.name}</div>
                      <div className="text-[10px] text-slate-500">{shop.category} | {shop.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-slate-800 px-2 py-1 rounded text-xs font-bold text-slate-300">
                        {shop.completed_orders_count}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {shop.completed_orders_count < shop.free_trial_limit ? (
                        <span className="text-[10px] text-emerald-400 font-bold px-2 py-0.5 bg-emerald-950/40 rounded-full border border-emerald-900/50">
                          🎁 {shop.completed_orders_count}/{shop.free_trial_limit} USED
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500 font-bold px-2 py-0.5 bg-slate-950 rounded-full">
                          EXPIRED
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`font-bold ${commission > 0 ? 'text-amber-400' : 'text-slate-600'}`}>
                        ₹{commission}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => toggleShopActive(shop.id)}
                        className={`text-xs font-bold px-3 py-1 rounded-lg ${
                          shop.is_active ? 'bg-emerald-950/40 text-emerald-400' : 'bg-red-950/40 text-red-400'
                        }`}
                      >
                        {shop.is_active ? 'Active' : 'Paused'}
                      </button>
                      <button className="text-slate-400 hover:text-white"><ExternalLink size={16} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admin Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="card p-6 bg-slate-900 border-slate-800">
          <h2 className="text-lg font-bold text-white mb-4">Master UPI Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Primary UPI ID</label>
              <input
                type="text"
                value={upiSettings.upi_id}
                onChange={(e) => setUpiSettings({...upiSettings, upi_id: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Commission Per Order (₹)</label>
              <input
                type="number"
                value={upiSettings.commission_per_order}
                onChange={(e) => setUpiSettings({...upiSettings, commission_per_order: parseFloat(e.target.value)})}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
              />
            </div>
            <button
              onClick={() => toast.success('Settings updated!')}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-sm"
            >
              Save Settings
            </button>
          </div>
        </div>

        <div className="card p-6 bg-slate-900 border-slate-800">
          <h2 className="text-lg font-bold text-white mb-4">System Backup</h2>
          <p className="text-sm text-slate-400 mb-6">Download all shop, order, and commission data for offline bookkeeping.</p>
          <div className="flex gap-4">
            <button className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2">
              Export Commission Report (CSV)
            </button>
            <button className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2">
              Export All Shops (Excel)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
