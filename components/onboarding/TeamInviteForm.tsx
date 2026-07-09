'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useTeamInvite } from '@/hooks/onboarding/useTeamInvite';

interface TeamInviteFormProps {
  onNext: () => void;
}

interface InviteInput {
  email: string;
  fullName: string;
}

export default function TeamInviteForm({ onNext }: TeamInviteFormProps) {
  const [invites, setInvites] = useState<InviteInput[]>([{ email: '', fullName: '' }]);
  const [error, setError] = useState('');

  // 🚀 TanStack Hook shadiyane bajate hue hazir hai
  const { mutate: sendTeamInvites, isPending } = useTeamInvite();

  const addInviteField = () => {
    if (invites.length >= 20) return alert('You can invite a maximum of 20 members at once.');
    setInvites([...invites, { email: '', fullName: '' }]);
  };

  const removeInviteField = (index: number) => {
    const updated = invites.filter((_, i) => i !== index);
    setInvites(updated);
  };

  const handleInputChange = (index: number, field: keyof InviteInput, value: string) => {
    const updated = [...invites];
    updated[index][field] = value;
    setInvites(updated); // 👈 Yahan ab koi setSchedules nahi hai, perfectly safe!
  };

 const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  setError('');

  const validInvites = invites.filter(inv => inv.email.trim() !== '');
  
  // 🎯 Yeh log laga kar browser ke console (F12) mein check karo click ke baad:
  console.log("Valid Invites Array:", validInvites);

  if (validInvites.length === 0) {
    console.log("Bypassing API because validInvites is empty!");
    onNext();
    return;
  }
  
  // ... baqi mutation call

    // 🚀 Payload structure jo backend ko chahiye
    const payload = {
      invites: validInvites.map(inv => ({
        email: inv.email,
        fullName: inv.fullName
      }))
    };

    console.log("Sending payload to backend:", payload);

    // TanStack Query ke zariye hit
    sendTeamInvites(payload, {
      onSuccess: (res) => {
        console.log('Backend response success:', res);
        onNext(); 
      },
      onError: (err: any) => {
        console.error("Mutation error details:", err);
        setError(err.response?.data?.message || 'Failed to process team invitations.');
      }
    });
  };

  return (
    <div className="space-y-5 text-left">
      <div>
        <h3 className="text-lg font-bold text-gray-900">Invite Your Team</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Add your sales agents to the organization. You can skip this by clicking next without entering emails.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
          {invites.map((invite, index) => (
            <div key={index} className="flex gap-2 items-end border-b border-gray-50 pb-3 last:border-0">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name</label>
                <Input
                  type="text"
                  placeholder="John Doe"
                  value={invite.fullName}
                  onChange={(e) => handleInputChange(index, 'fullName', e.target.value)}
                  required={invite.email.trim() !== ''} // Agar email likhi ho toh name zaroori hai
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Email Address</label>
                <Input
                  type="email"
                  placeholder="agent@company.com"
                  value={invite.email}
                  onChange={(e) => handleInputChange(index, 'email', e.target.value)}
                />
              </div>
              {invites.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeInviteField(index)}
                  className="p-2 text-gray-400 hover:text-red-500 transition mb-1 text-sm"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addInviteField}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition"
        >
          + Add Another Member
        </button>

        <div className="pt-3">
          <Button
            type="submit"
            isLoading={isPending}
            className="w-full h-11 text-base font-semibold shadow-md bg-blue-600 hover:bg-blue-700 text-white"
          >
            {invites.some(i => i.email.trim() !== '') ? 'Invite & Continue' : 'Skip Team Invite ⏭️'}
          </Button>
        </div>
      </form>
    </div>
  );
}