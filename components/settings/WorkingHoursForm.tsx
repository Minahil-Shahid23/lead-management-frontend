'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useWorkingHours } from '@/hooks/onboarding/useWorkingHours';
import { DaySchedule } from '@/types/onboarding';
import { updateOrganizationSettings } from '@/services/settings.service';

interface WorkingHoursFormProps {
  initialData?: DaySchedule[];
  onSuccess?: () => void;
  isSettingsMode?: boolean;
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

export default function WorkingHoursForm({ initialData, onSuccess, isSettingsMode = false }: WorkingHoursFormProps) {
  const [schedules, setSchedules] = useState<DaySchedule[]>(initialData || INITIAL_DAYS);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const { mutate: submitWorkingHours, isPending: isOnboardingPending } = useWorkingHours();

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 🟢 Settings Page Flow: Direct PATCH to Settings API
    if (isSettingsMode) {
      setIsSavingSettings(true);
      try {
        await updateOrganizationSettings({ workingHours: schedules });
        alert('Working hours updated successfully!');
        onSuccess?.();
      } catch (error: any) {
        alert(error.response?.data?.message || error.response?.data?.error || 'Error updating settings!');
      } finally {
        setIsSavingSettings(false);
      }
      return;
    }

    // 🟡 Initial Onboarding Flow
    submitWorkingHours(
      { workingHours: schedules },
      {
        onSuccess: (response) => {
          alert('Working hours updated successfully!');
          onSuccess?.();
        },
        onError: (error: any) => {
          alert(error.response?.data?.message || 'Failed to update working hours.');
        }
      }
    );
  };

  const isPending = isSettingsMode ? isSavingSettings : isOnboardingPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left">
      <div>
        <h2 className="text-xl font-semibold text-text">Working Hours</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Choose the days and hours your business is open.
        </p>
      </div>

      <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
        {schedules.map((item, idx) => (
          <div
            key={item.day}
            className={`flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 border rounded-lg transition-colors gap-2 sm:gap-3 ${
              item.enabled ? 'border-primary-light bg-primary-light/40' : 'border-border-light bg-border-light/50 opacity-60'
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={item.enabled}
                onChange={() => handleToggle(idx)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary-ring cursor-pointer accent-primary"
              />
              <span className="text-sm font-medium text-text w-24">{item.day}</span>
            </div>

            <div className="flex items-center gap-2 pl-7 sm:pl-0">
              <input
                type="time"
                value={item.openTime}
                disabled={!item.enabled}
                onChange={(e) => handleTimeChange(idx, 'openTime', e.target.value)}
                className="px-2 py-1.5 border border-border rounded-lg text-xs bg-surface text-text focus:outline-none focus:ring-2 focus:ring-primary-ring disabled:opacity-50"
              />
              <span className="text-xs text-text-muted">to</span>
              <input
                type="time"
                value={item.closeTime}
                disabled={!item.enabled}
                onChange={(e) => handleTimeChange(idx, 'closeTime', e.target.value)}
                className="px-2 py-1.5 border border-border rounded-lg text-xs bg-surface text-text focus:outline-none focus:ring-2 focus:ring-primary-ring disabled:opacity-50"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2">
        <Button
          type="submit"
          fullWidth
          disabled={isPending}
          isLoading={isPending}
        >
          {isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
}
