'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import axios from 'axios';

interface BusinessFormProps {
  onNext: () => void;
}

export default function BusinessForm({ onNext }: BusinessFormProps) {
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('Technology');
  const [companySize, setCompanySize] = useState('ONE_TO_TEN');
  const [timezone, setTimezone] = useState('Asia/Karachi');
  const [address, setAddress] = useState('');
  const [loadingLocation, setLoadingLocation] = useState(false);


  // 🔄 BusinessForm.tsx ke andar Mutation ko is tarah update karein:
const mutation = useMutation({
  mutationFn: async (formData: any) => {
    const token = localStorage.getItem('token'); 
    
    // 👈 Yahan direct backend ka poora URL (http://localhost:3000) likh dein:
    return (await axios.patch('http://localhost:3000/api/v1/onboarding/organization', formData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
    })).data;
  },
  onSuccess: (res) => {
    console.log('Backend Response:', res);
    if (res.success) {
      onNext(); 
    }
  },
  onError: (error: any) => {
    alert(error.response?.data?.message || error.response?.data?.error || 'Error saving organization setup!');
  }
});

  const handleDetectLocation = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported');
    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          if (res.data && res.data.display_name) setAddress(res.data.display_name);
        } catch {
          setAddress(`${latitude}, ${longitude}`);
        }
        setLoadingLocation(false);
      },
      () => {
        setLoadingLocation(false);
        alert('Could not detect location.');
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return alert('Please enter your company name');
    
    mutation.mutate({
      name,
      industry,
      companySize, 
      timezone,
      location: address || undefined // Map ka address 'location' string key me bhej rahe hain
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left">
      {/* Company Name */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Company Name</label>
        <Input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Hatz Solutions"
          required
        />
      </div>

      {/* Location Row Layout */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Business Location</label>
        <div className="flex gap-2 items-center">
          <div className="flex-1">
            <Input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Type address or detect..."
            />
          </div>
          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={loadingLocation}
            className="h-10 px-4 bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700 text-xs font-bold rounded-md whitespace-nowrap transition-all shadow-sm"
          >
            {loadingLocation ? 'Detecting...' : '📍 Detect Me'}
          </button>
        </div>

        {/* Map view */}
        {address && (
          <div className="mt-3 border border-gray-200 rounded-lg overflow-hidden h-[180px] shadow-inner">
            <iframe
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
            ></iframe>
          </div>
        )}
      </div>

      {/* Industry */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Industry</label>
        <Input
          type="text"
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          placeholder="e.g. Technology"
          required
        />
      </div>

      {/* Multi-column Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Company Size</label>
          <select
            value={companySize}
            onChange={(e) => setCompanySize(e.target.value)}
            className="w-full h-10 px-3 border border-gray-300 rounded-md shadow-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          >
            <option value="ONE_TO_TEN">1 - 10 employees</option>
            <option value="ELEVEN_TO_FIFTY">11 - 50 employees</option>
            <option value="FIFTY_ONE_TO_TWO_HUNDRED">51 - 200 employees</option>
            <option value="TWO_HUNDRED_ONE_TO_FIVE_HUNDRED">201 - 500 employees</option>
            <option value="FIVE_HUNDRED_PLUS">500+ employees</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Timezone</label>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full h-10 px-3 border border-gray-300 rounded-md shadow-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          >
            <option value="Asia/Karachi">Asia/Karachi (PKT)</option>
            <option value="UTC">UTC</option>
          </select>
        </div>
      </div>

      {/* Action Button Loader Sync */}
      <div className="pt-3">
        <Button 
          type="submit" 
          disabled={mutation.isPending}
          className="w-full h-11 text-base font-semibold shadow-md"
        >
          {mutation.isPending ? 'Saving to Backend...' : 'Next: Payment'}
        </Button>
      </div>
    </form>
  );
}