"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

interface FormData {
  customer_name: string;
  customer_phone: string;
  address: string;
  issue: string;
}

interface ValidationErrors {
  customer_name?: string;
  customer_phone?: string;
  address?: string;
  issue?: string;
}

export default function HomeServiceForm({
  type
}: {
  type: 'Plumber' | 'Electrician' | 'AC repair' | 'Washing machine repair' | 'Compounder' | 'Nurse' | 'Doctor'
}) {
  const [formData, setFormData] = useState<FormData>({
    customer_name: "",
    customer_phone: "",
    address: "",
    issue: "",
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  // Load customer profile from localStorage on mount
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem("cravecarts_customer_profile");
      if (savedProfile) {
        const profile = JSON.parse(savedProfile);
        setFormData(prev => ({
          ...prev,
          customer_name: profile.name || "",
          customer_phone: profile.phone || "",
          address: profile.address || "",
        }));
      }
    } catch (e) {
      console.error("Error loading customer profile:", e);
    }
  }, []);

  // Save profile to localStorage when form data changes
  useEffect(() => {
    try {
      const profile = {
        name: formData.customer_name,
        phone: formData.customer_phone,
        address: formData.address,
      };
      localStorage.setItem("cravecarts_customer_profile", JSON.stringify(profile));
    } catch (e) {
      console.error("Error saving customer profile:", e);
    }
  }, [formData]);

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    if (!formData.customer_name.trim()) {
      newErrors.customer_name = "Customer name is required";
    }

    const phoneDigits = formData.customer_phone.replace(/\D/g, '');
    if (phoneDigits.length !== 10) {
      newErrors.customer_phone = "Enter a valid 10-digit phone number";
    }

    if (!formData.address.trim()) {
      newErrors.address = "House/Locality address is required";
    }

    if (!formData.issue.trim()) {
      newErrors.issue = "Issue description is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSubmitting(true);
    setMsg(null);

    try {
      const { error } = await supabase.from('service_bookings').insert({
        customer_name: formData.customer_name.trim(),
        customer_phone: formData.customer_phone.trim(),
        service_type: type,
        issue: formData.issue.trim(),
        address: formData.address.trim(),
        status: 'pending',
        visiting_fee: 199,
        preferred_slot: 'ASAP',
      });

      if (error) throw error;

      setMsg({ type: 'success', text: 'Service request submitted successfully!' });

      // Clear form after successful submission
      setFormData({ customer_name: "", customer_phone: "", address: "", issue: "" });

    } catch (error) {
      console.error('Error submitting service request:', error);
      setMsg({ type: 'error', text: 'Failed to submit request. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user types
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="bg-slate-900 dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-800 space-y-4">
      <h3 className="font-bold text-white dark:text-white text-lg">Book {type}</h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Customer Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Customer Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={formData.customer_name}
            onChange={(e) => handleChange('customer_name', e.target.value)}
            placeholder="Your full name"
            className={`w-full border rounded-xl px-4 py-3 text-sm bg-slate-800 text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none transition ${
              errors.customer_name ? 'border-red-500' : 'border-slate-700'
            }`}
          />
          {errors.customer_name && (
            <p className="mt-1 text-xs text-red-400">{errors.customer_name}</p>
          )}
        </div>

        {/* Customer Phone */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            10-Digit Phone Number <span className="text-red-400">*</span>
          </label>
          <input
            type="tel"
            value={formData.customer_phone}
            onChange={(e) => handleChange('customer_phone', e.target.value)}
            placeholder="9876543210"
            maxLength={15}
            className={`w-full border rounded-xl px-4 py-3 text-sm bg-slate-800 text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none transition ${
              errors.customer_phone ? 'border-red-500' : 'border-slate-700'
            }`}
            inputMode="numeric"
          />
          {errors.customer_phone && (
            <p className="mt-1 text-xs text-red-400">{errors.customer_phone}</p>
          )}
        </div>

        {/* Address / House / Locality */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            House / Locality Address <span className="text-red-400">*</span>
          </label>
          <textarea
            value={formData.address}
            onChange={(e) => handleChange('address', e.target.value)}
            placeholder="e.g., House 45, Near Hanuman Mandir, Japla, 822116"
            rows={3}
            className={`w-full border rounded-xl px-4 py-3 text-sm bg-slate-800 text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none transition resize-none ${
              errors.address ? 'border-red-500' : 'border-slate-700'
            }`}
          />
          {errors.address && (
            <p className="mt-1 text-xs text-red-400">{errors.address}</p>
          )}
        </div>

        {/* Issue Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Issue Description <span className="text-red-400">*</span>
          </label>
          <textarea
            value={formData.issue}
            onChange={(e) => handleChange('issue', e.target.value)}
            placeholder="Describe the problem (e.g., AC not cooling, water leaking from pipe...)"
            rows={3}
            className={`w-full border rounded-xl px-4 py-3 text-sm bg-slate-800 text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none transition resize-none ${
              errors.issue ? 'border-red-500' : 'border-slate-700'
            }`}
          />
          {errors.issue && (
            <p className="mt-1 text-xs text-red-400">{errors.issue}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-600/50 text-white py-3 rounded-xl font-semibold text-sm transition-colors"
        >
          {submitting ? 'Submitting...' : 'Submit Request'}
        </button>

        {/* Success/Error Message */}
        {msg && (
          <div className={`p-3 rounded-xl text-sm font-semibold ${
            msg.type === 'success'
              ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
              : 'bg-rose-950/60 border border-rose-500/40 text-rose-300'
          }`}>
            {msg.type === 'success' ? (
              <div className="flex items-center justify-between">
                <span>✓ {msg.text}</span>
                <button
                  type="button"
                  onClick={() => router.push('/my-orders')}
                  className="text-xs bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-lg font-bold transition"
                >
                  View My Orders →
                </button>
              </div>
            ) : (
              <span>✕ {msg.text}</span>
            )}
          </div>
        )}
      </form>
    </div>
  );
}