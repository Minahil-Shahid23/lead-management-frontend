'use client';

import { useState } from 'react';
import axios from 'axios';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

interface LeadImportFormProps {
  onNext: () => void;
}

export default function LeadImportForm({ onNext }: LeadImportFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [showManualForm, setShowManualForm] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualPhone, setManualPhone] = useState('');

  const handleCsvSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return alert('Please select a CSV file first.');

    setIsLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    const mapping = { fullName: 'Name', email: 'Email', phone: 'Phone' };
    formData.append('columnMapping', JSON.stringify(mapping));

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:3001/api/v1/onboarding/import',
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
        onNext();
      }
    } catch (err: any) {
      if (err.response?.status === 422 || err.response?.data?.data?.currentStep === 'FIRST_LEAD') {
        setError('CSV template was invalid or empty. Please insert at least one lead manually.');
        setShowManualForm(true);
      } else {
        setError(err.response?.data?.message || 'Failed to upload CSV file.');
      }
    } finally {
      setIsLoading(false);
    }
  };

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
        'http://localhost:3001/api/v1/onboarding/leads/manual',
        { fullName: manualName, email: manualEmail || undefined, phone: manualPhone || undefined },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.status === 201 || res.data?.success) {
        alert('First lead created successfully!');
        onNext();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save manual lead.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5 text-left">
      <div>
        <h3 className="text-lg font-bold text-text">
          {!showManualForm ? 'Import Customer Leads' : 'Create First Lead'}
        </h3>
        <p className="text-xs text-text-muted mt-0.5">
          {!showManualForm
            ? 'Upload a CSV file containing your customer base.'
            : 'Add a single customer manually to activate the platform.'}
        </p>
      </div>

      {error && <Alert type="warning" message={error} />}

      {!showManualForm ? (
        <form onSubmit={handleCsvSubmit} className="space-y-4">
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors">
            <input
              type="file"
              accept=".csv"
              className="hidden"
              id="csv-file-input"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <label htmlFor="csv-file-input" className="cursor-pointer space-y-2 block">
              <svg className="h-8 w-8 mx-auto text-text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
              <span className="block text-sm font-semibold text-primary">
                {file ? file.name : 'Select CSV File'}
              </span>
              <span className="block text-xs text-text-muted">Max size 5MB (.csv only)</span>
            </label>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="submit"
              fullWidth
              isLoading={isLoading}
              className="h-11 text-base font-semibold"
            >
              Upload & Process CSV
            </Button>
            <button
              type="button"
              onClick={() => setShowManualForm(true)}
              className="text-xs text-text-muted hover:text-text px-2 py-2 transition-colors"
            >
              Enter Manually
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <Input
            label="Full Name"
            type="text"
            placeholder="Elon Musk"
            value={manualName}
            onChange={(e) => setManualName(e.target.value)}
            required
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="elon@spacex.com"
            value={manualEmail}
            onChange={(e) => setManualEmail(e.target.value)}
          />
          <Input
            label="Phone Number"
            type="text"
            placeholder="+123456789"
            value={manualPhone}
            onChange={(e) => setManualPhone(e.target.value)}
          />

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowManualForm(false)}
              disabled={isLoading}
              className="sm:w-1/3 h-11"
            >
              Back to CSV
            </Button>
            <Button
              type="submit"
              fullWidth
              isLoading={isLoading}
              className="sm:flex-1 h-11 text-base font-semibold"
            >
              Save & Continue
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
