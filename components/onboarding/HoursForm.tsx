// 'use client';

// import { useState } from 'react';
// import { Button } from '@/components/ui/Button';
// import { useWorkingHours } from '@/hooks/onboarding/useWorkingHours';
// import { DaySchedule } from '@/types/onboarding';

// interface HoursFormProps {
//   onNext: () => void;
// }

// const INITIAL_DAYS: DaySchedule[] = [
//   { day: 'Monday', enabled: true, openTime: '09:00', closeTime: '17:00' },
//   { day: 'Tuesday', enabled: true, openTime: '09:00', closeTime: '17:00' },
//   { day: 'Wednesday', enabled: true, openTime: '09:00', closeTime: '17:00' },
//   { day: 'Thursday', enabled: true, openTime: '09:00', closeTime: '17:00' },
//   { day: 'Friday', enabled: true, openTime: '09:00', closeTime: '17:00' },
//   { day: 'Saturday', enabled: false, openTime: '09:00', closeTime: '17:00' },
//   { day: 'Sunday', enabled: false, openTime: '09:00', closeTime: '17:00' },
// ];

// export default function HoursForm({ onNext }: HoursFormProps) {
//   const [schedules, setSchedules] = useState<DaySchedule[]>(INITIAL_DAYS);

//   const { mutate: submitWorkingHours, isPending } = useWorkingHours();

//   const handleToggle = (index: number) => {
//     const updated = [...schedules];
//     updated[index].enabled = !updated[index].enabled;
//     setSchedules(updated);
//   };

//   const handleTimeChange = (index: number, field: 'openTime' | 'closeTime', value: string) => {
//     const updated = [...schedules];
//     updated[index][field] = value;
//     setSchedules(updated);
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();

//     submitWorkingHours(
//       { workingHours: schedules },
//       {
//         onSuccess: (response) => {
//           onNext();
//         },
//         onError: (error: any) => {
//           alert(error.response?.data?.message || 'Failed to update working hours.');
//         }
//       }
//     );
//   };

//   return (
//     <form onSubmit={handleSubmit} className="space-y-5 text-left">
//       <div>
//         <h3 className="text-lg font-bold text-text">Business Hours</h3>
//         <p className="text-xs text-text-muted mt-0.5">Configure your operating weekly availability.</p>
//       </div>

//       <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
//         {schedules.map((item, idx) => (
//           <div
//             key={item.day}
//             className={`flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 border rounded-lg transition-colors gap-2 sm:gap-3 ${
//               item.enabled ? 'border-primary-light bg-primary-light/30' : 'border-border-light bg-border-light/50 opacity-60'
//             }`}
//           >
//             <div className="flex items-center gap-3">
//               <input
//                 type="checkbox"
//                 checked={item.enabled}
//                 onChange={() => handleToggle(idx)}
//                 className="w-4 h-4 text-primary border-border rounded focus:ring-primary-ring cursor-pointer"
//               />
//               <span className="text-sm font-semibold text-text w-24">{item.day}</span>
//             </div>

//             <div className="flex items-center gap-2 pl-7 sm:pl-0">
//               <input
//                 type="time"
//                 value={item.openTime}
//                 disabled={!item.enabled}
//                 onChange={(e) => handleTimeChange(idx, 'openTime', e.target.value)}
//                 className="px-2 py-1.5 border border-border rounded-lg text-xs bg-surface text-text disabled:opacity-50"
//               />
//               <span className="text-xs text-text-muted">to</span>
//               <input
//                 type="time"
//                 value={item.closeTime}
//                 disabled={!item.enabled}
//                 onChange={(e) => handleTimeChange(idx, 'closeTime', e.target.value)}
//                 className="px-2 py-1.5 border border-border rounded-lg text-xs bg-surface text-text disabled:opacity-50"
//               />
//             </div>
//           </div>
//         ))}
//       </div>

//       <div className="flex flex-col gap-3 pt-2 sm:flex-row">
//         <Button
//           type="submit"
//           fullWidth
//           disabled={isPending}
//           isLoading={isPending}
//           className="h-11 text-base font-semibold"
//         >
//           {isPending ? 'Saving...' : 'Next: Team Invite'}
//         </Button>
//       </div>
//     </form>
//   );
// }


'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useWorkingHours } from '@/hooks/onboarding/useWorkingHours';
import { DaySchedule } from '@/types/onboarding';

interface HoursFormProps {
  onNext: () => void;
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

export default function HoursForm({ onNext }: HoursFormProps) {
  const [schedules, setSchedules] = useState<DaySchedule[]>(INITIAL_DAYS);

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

    submitWorkingHours(
      { workingHours: schedules },
      {
        onSuccess: (response) => {
          onNext();
        },
        onError: (error: any) => {
          alert(error.response?.data?.message || 'Failed to update working hours.');
        }
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left">
      <div>
        <h2 className="text-xl font-semibold text-text">Set your working hours</h2>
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
          {isPending ? 'Saving...' : 'Next: Team Invite'}
        </Button>
      </div>
    </form>
  );
}