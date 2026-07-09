'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useWorkingHours } from '@/hooks/onboarding/useWorkingHours'; // 👈 Tumhara naya folder path
import { DaySchedule } from '@/types/onboarding';

interface HoursFormProps {
  onNext: () => void;
  onBack: () => void;
}

const INITIAL_DAYS: DaySchedule[] = [
  { day: 'Monday', enabled: true, openTime: '09:00', closeTime: '17:00' },
  { day: 'Tuesday', enabled: true, openTime: '09:00', closeTime: '17:00' },
  { day: 'Wednesday', enabled: true, openTime: '09:00', closeTime: '17:00' },
  { day: 'Thursday', enabled: true, openTime: '09:00', closeTime: '17:00' },
  { day: 'Friday', enabled: true, openTime: '09:00', closeTime: '17:00' },
  { day: 'Saturday', enabled: false, openTime: '09:00', closeTime: '17:00' },
  { day: 'Sunday', enabled: false, openTime: '09:00', closeTime: '17:00' },
];

export default function HoursForm({ onNext, onBack }: HoursFormProps) {
  const [schedules, setSchedules] = useState<DaySchedule[]>(INITIAL_DAYS);
  
  // 🔥 TanStack Mutation Hook call ki
  const { mutate: submitWorkingHours, isPending } = useWorkingHours();

  const handleToggle = (index: number) => {
    const updated = [...schedules];
    updated[index].enabled = !updated[index].enabled;
    setSchedules(updated);
  };

  const handleTimeChange = (index: number, field: 'openTime' | 'closeTime', value: string) => {
    const updated = [...schedules];
    updated[index][field] = value;
    setSchedules(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Payload bhejte hain jo types ke mutabiq hai
    submitWorkingHours(
      { workingHours: schedules }, 
      {
        onSuccess: (response) => {
          console.log('Working hours saved successfully:', response.message);
          onNext(); // Next step par shift kar jao (Team Invite)
        },
        onError: (error: any) => {
          alert(error.response?.data?.message || 'Failed to update workflow timeline slots.');
        }
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-left">
      <div>
        <h3 className="text-lg font-bold text-gray-900">Business Hours</h3>
        <p className="text-xs text-gray-500 mt-0.5">Configure your operating weekly availability timeline slots.</p>
      </div>

      <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
        {schedules.map((item, idx) => (
          <div 
            key={item.day} 
            className={`flex items-center justify-between p-3 border rounded-lg transition-all ${
              item.enabled ? 'border-blue-100 bg-blue-50/40' : 'border-gray-100 bg-gray-50 opacity-60'
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={item.enabled}
                onChange={() => handleToggle(idx)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
              />
              <span className="text-sm font-semibold text-gray-800 w-24">{item.day}</span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="time"
                value={item.openTime}
                disabled={!item.enabled}
                onChange={(e) => handleTimeChange(idx, 'openTime', e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded-md text-xs bg-white text-gray-900"
              />
              <span className="text-xs text-gray-400">to</span>
              <input
                type="time"
                value={item.closeTime}
                disabled={!item.enabled}
                onChange={(e) => handleTimeChange(idx, 'closeTime', e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded-md text-xs bg-white text-gray-900"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          disabled={isPending}
          className="w-1/3 h-11 text-sm font-medium border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition"
        >
          Back
        </button>
        <Button type="submit" disabled={isPending} className="w-2/3 h-11 text-base font-semibold shadow-md">
          {isPending ? 'Saving Slots...' : 'Next: Team Invite'}
        </Button>
      </div>
    </form>
  );
}