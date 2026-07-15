// 'use client';

// import { useState } from 'react';
// import { Input } from '@/components/ui/Input';
// import { Button } from '@/components/ui/Button';
// import { useBusinessOnboarding } from '@/hooks/onboarding/useBusinessOnboarding';
// import axios from 'axios';

// interface BusinessFormProps {
//   onNext: () => void;
// }

// export default function BusinessForm({ onNext }: BusinessFormProps) {
//   const [name, setName] = useState('');
//   const [industry, setIndustry] = useState('Technology');
//   const [companySize, setCompanySize] = useState('ONE_TO_TEN');
//   const [timezone, setTimezone] = useState('Asia/Karachi');
//   const [address, setAddress] = useState('');
//   const [loadingLocation, setLoadingLocation] = useState(false);

//   const { mutate: submitBusinessInfo, isPending } = useBusinessOnboarding();

//   const handleDetectLocation = () => {
//     if (!navigator.geolocation) return alert('Geolocation not supported');
//     setLoadingLocation(true);
//     navigator.geolocation.getCurrentPosition(
//       async (position) => {
//         const { latitude, longitude } = position.coords;
//         try {
//           const res = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
//           if (res.data && res.data.display_name) setAddress(res.data.display_name);
//         } catch {
//           setAddress(`${latitude}, ${longitude}`);
//         }
//         setLoadingLocation(false);
//       },
//       () => {
//         setLoadingLocation(false);
//         alert('Could not detect location.');
//       }
//     );
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!name.trim()) return alert('Please enter your company name');

//     submitBusinessInfo({
//       name,
//       industry,
//       companySize,
//       timezone,
//       location: address || undefined
//     }, {
//       onSuccess: (res) => {
//         if (res.success) {
//           onNext();
//         }
//       },
//       onError: (error: any) => {
//         alert(error.response?.data?.message || error.response?.data?.error || 'Error saving organization setup!');
//       }
//     });
//   };

//   return (
//     <form onSubmit={handleSubmit} className="space-y-5 text-left">
//       {/* Company Name */}
//       <Input
//         label="Company Name"
//         type="text"
//         value={name}
//         onChange={(e) => setName(e.target.value)}
//         placeholder="e.g. Hatz Solutions"
//         required
//       />

//       {/* Location */}
//       <div>
//         <label className="block text-sm font-medium text-text-secondary mb-1.5">Business Location</label>
//         <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
//           <div className="flex-1">
//             <Input
//               type="text"
//               value={address}
//               onChange={(e) => setAddress(e.target.value)}
//               placeholder="Type address or detect..."
//             />
//           </div>
//           <button
//             type="button"
//             onClick={handleDetectLocation}
//             disabled={loadingLocation}
//             className="shrink-0 h-10 px-4 bg-border-light hover:bg-border border border-border text-text-secondary text-xs font-bold rounded-lg whitespace-nowrap transition-colors"
//           >
//             {loadingLocation ? 'Detecting...' : 'Detect Location'}
//           </button>
//         </div>

//         {address && (
//           <div className="mt-3 border border-border-light rounded-lg overflow-hidden h-[180px]">
//             <iframe
//               width="100%"
//               height="100%"
//               style={{ border: 0 }}
//               loading="lazy"
//               src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
//             ></iframe>
//           </div>
//         )}
//       </div>

//       {/* Industry */}
//       <Input
//         label="Industry"
//         type="text"
//         value={industry}
//         onChange={(e) => setIndustry(e.target.value)}
//         placeholder="e.g. Technology"
//         required
//       />

//       {/* Company Size + Timezone */}
//       <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//         <div>
//           <label className="block text-sm font-medium text-text-secondary mb-1.5">Company Size</label>
//           <select
//             value={companySize}
//             onChange={(e) => setCompanySize(e.target.value)}
//             className="w-full rounded-lg border border-border px-3 py-2.5 text-sm text-text bg-surface focus:outline-none focus:ring-2 focus:ring-primary-ring"
//           >
//             <option value="ONE_TO_TEN">1 - 10 employees</option>
//             <option value="ELEVEN_TO_FIFTY">11 - 50 employees</option>
//             <option value="FIFTY_ONE_TO_TWO_HUNDRED">51 - 200 employees</option>
//             <option value="TWO_HUNDRED_ONE_TO_FIVE_HUNDRED">201 - 500 employees</option>
//             <option value="FIVE_HUNDRED_PLUS">500+ employees</option>
//           </select>
//         </div>

//         <div>
//           <label className="block text-sm font-medium text-text-secondary mb-1.5">Timezone</label>
//           <select
//             value={timezone}
//             onChange={(e) => setTimezone(e.target.value)}
//             className="w-full rounded-lg border border-border px-3 py-2.5 text-sm text-text bg-surface focus:outline-none focus:ring-2 focus:ring-primary-ring"
//           >
//             <option value="Asia/Karachi">Asia/Karachi (PKT)</option>
//             <option value="UTC">UTC</option>
//           </select>
//         </div>
//       </div>

//       {/* Submit */}
//       <div className="pt-2">
//         <Button
//           type="submit"
//           fullWidth
//           disabled={isPending}
//           isLoading={isPending}
//           className="h-11 text-base font-semibold"
//         >
//           {isPending ? 'Saving...' : 'Next: Working Hours'}
//         </Button>
//       </div>
//     </form>
//   );
// }




'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useBusinessOnboarding } from '@/hooks/onboarding/useBusinessOnboarding';
import axios from 'axios';

interface BusinessFormProps {
  onNext: () => void;
}

function LocationPinIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
    </svg>
  );
}

export default function BusinessForm({ onNext }: BusinessFormProps) {
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('Technology');
  const [companySize, setCompanySize] = useState('ONE_TO_TEN');
  const [timezone, setTimezone] = useState('Asia/Karachi');
  const [address, setAddress] = useState('');
  const [loadingLocation, setLoadingLocation] = useState(false);

  const { mutate: submitBusinessInfo, isPending } = useBusinessOnboarding();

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

    submitBusinessInfo({
      name,
      industry,
      companySize,
      timezone,
      location: address || undefined
    }, {
      onSuccess: (res) => {
        if (res.success) {
          onNext();
        }
      },
      onError: (error: any) => {
        alert(error.response?.data?.message || error.response?.data?.error || 'Error saving organization setup!');
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left">
      <div className="mb-2">
        <h2 className="text-xl font-semibold text-text">Tell us about your business</h2>
        <p className="mt-1 text-sm text-text-secondary">
          This helps us set up your workspace correctly.
        </p>
      </div>

      {/* Company Name */}
      <Input
        label="Company Name"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Hatz Solutions"
        required
      />

      {/* Location */}
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">Business Location</label>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex-1">
            <Input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Type address or detect..."
              leftIcon={<LocationPinIcon />}
            />
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={handleDetectLocation}
            isLoading={loadingLocation}
            className="shrink-0 whitespace-nowrap"
          >
            {loadingLocation ? 'Detecting...' : 'Detect Location'}
          </Button>
        </div>

        {address && (
          <div className="mt-3 border border-border-light rounded-lg overflow-hidden h-[180px]">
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
      <Input
        label="Industry"
        type="text"
        value={industry}
        onChange={(e) => setIndustry(e.target.value)}
        placeholder="e.g. Technology"
        required
      />

      {/* Company Size + Timezone */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Company Size"
          value={companySize}
          onChange={(e) => setCompanySize(e.target.value)}
        >
          <option value="ONE_TO_TEN">1 - 10 employees</option>
          <option value="ELEVEN_TO_FIFTY">11 - 50 employees</option>
          <option value="FIFTY_ONE_TO_TWO_HUNDRED">51 - 200 employees</option>
          <option value="TWO_HUNDRED_ONE_TO_FIVE_HUNDRED">201 - 500 employees</option>
          <option value="FIVE_HUNDRED_PLUS">500+ employees</option>
        </Select>

        <Select
          label="Timezone"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
        >
          <option value="Asia/Karachi">Asia/Karachi (PKT)</option>
          <option value="UTC">UTC</option>
        </Select>
      </div>

      {/* Submit */}
      <div className="pt-2">
        <Button
          type="submit"
          fullWidth
          disabled={isPending}
          isLoading={isPending}
        >
          {isPending ? 'Saving...' : 'Next: Working Hours'}
        </Button>
      </div>
    </form>
  );
}