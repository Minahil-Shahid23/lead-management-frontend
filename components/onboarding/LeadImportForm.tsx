'use client';

import { useState } from 'react';
import axios from 'axios';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface LeadImportFormProps {
  onNext: () => void;
}

export default function LeadImportForm({ onNext }: LeadImportFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // 🔄 Fallback Form States (Virtual Step: FIRST_LEAD)
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualPhone, setManualPhone] = useState('');

  // 1. 📥 CSV FILE UPLOAD HANDLER
  const handleCsvSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return alert('Please select a CSV file first.');

    setIsLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);
    
    // Shakir ke core column mapping constraints pass karna mandatory hai
    const mapping = { fullName: 'Name', email: 'Email', phone: 'Phone' };
    formData.append('columnMapping', JSON.stringify(mapping));

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:3000/api/v1/onboarding/import',
        formData,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          },
        }
      );

      if (res.data?.success) {
        alert('Leads imported successfully!');
        onNext(); // Direct Step 5 (Complete Setup) par phek dega
      }
    } catch (err: any) {
      console.error(err);
      // 🔥 Twist Check: Agar backend 422 bole aur bole FIRST_LEAD par jao
      if (err.response?.status === 422 || err.response?.data?.data?.currentStep === 'FIRST_LEAD') {
        setError('CSV template was invalid or empty. Please insert at least one lead manually.');
        setShowManualForm(true); // Fallback UI trigger
      } else {
        setError(err.response?.data?.message || 'Failed to upload CSV file.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // 2. ✍️ MANUAL FORM SUBMIT HANDLER (Fallback)
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName || (!manualEmail && !manualPhone)) {
      return alert('Full Name and at least Email or Phone is required.');
    }

    setIsLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:3000/api/v1/onboarding/leads/manual',
        { fullName: manualName, email: manualEmail || undefined, phone: manualPhone || undefined },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.status === 201 || res.data?.success) {
        alert('First lead created successfully!');
        onNext(); // Step 5 par phek dega
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to save manual lead.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5 text-left">
      <div>
        <h3 className="text-lg font-bold text-gray-900">
          {!showManualForm ? 'Step 4: Import Customer Leads' : 'Step 4b: Create First Lead'}
        </h3>
        <p className="text-xs text-gray-500 mt-0.5">
          {!showManualForm 
            ? 'Upload a CSV file containing your customer base to active CRM records.'
            : 'Add a single customer details manually to activate the platform core.'}
        </p>
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 text-amber-700 text-xs p-3 rounded-md">
          {error}
        </div>
      )}

      {/* 📁 INTERFACE 1: CSV UPLOAD CARD */}
      {!showManualForm ? (
        <form onSubmit={handleCsvSubmit} className="space-y-4">
          <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:border-blue-400 transition">
            <input 
              type="file" 
              accept=".csv"
              className="hidden" 
              id="csv-file-input"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <label htmlFor="csv-file-input" className="cursor-pointer space-y-2 block">
              <span className="block text-sm font-semibold text-blue-600 underline">
                {file ? file.name : 'Select CSV File'}
              </span>
              <span className="block text-[10px] text-gray-400">Max size 5MB (.csv formats only)</span>
            </label>
          </div>

          <div className="flex gap-2">
            <Button
              type="submit"
              isLoading={isLoading}
              className="flex-1 h-11 text-base font-semibold shadow-md bg-blue-600 hover:bg-blue-700 text-white"
            >
              Upload & Process CSV
            </Button>
            <button
              type="button"
              onClick={() => setShowManualForm(true)}
              className="text-xs text-gray-500 hover:text-gray-800 px-2"
            >
              Enter Manually ✍️
            </button>
          </div>
        </form>
      ) : (
        /* ✍️ INTERFACE 2: MANUAL FALLBACK FORM */
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name *</label>
            <Input
              type="text"
              placeholder="Elon Musk"
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Email Address</label>
            <Input
              type="email"
              placeholder="elon@spacex.com"
              value={manualEmail}
              onChange={(e) => setManualEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Phone Number</label>
            <Input
              type="text"
              placeholder="+123456789"
              value={manualPhone}
              onChange={(e) => setManualPhone(e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button 
              type="button" 
              variant="outline"
              onClick={() => setShowManualForm(false)} 
              disabled={isLoading}
              className="w-1/3 border border-gray-300 text-gray-700 bg-white"
            >
              Back to CSV
            </Button>
            <Button
              type="submit"
              isLoading={isLoading}
              className="flex-1 h-11 text-base font-semibold shadow-md bg-green-600 hover:bg-green-700 text-white"
            >
              Save & Continue
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}