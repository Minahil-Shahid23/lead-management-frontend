'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useTeamInvite } from '@/hooks/onboarding/useTeamInvite';
import { Alert } from '@/components/ui/Alert';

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
    setInvites(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validInvites = invites.filter(inv => inv.email.trim() !== '');

    if (validInvites.length === 0) {
      onNext();
      return;
    }

    const payload = {
      invites: validInvites.map(inv => ({
        email: inv.email,
        fullName: inv.fullName
      }))
    };

    sendTeamInvites(payload, {
      onSuccess: () => {
        onNext();
      },
      onError: (err: any) => {
        setError(err.response?.data?.message || 'Failed to process team invitations.');
      }
    });
  };

  return (
    <div className="space-y-5 text-left">
      <div>
        <h3 className="text-lg font-bold text-text">Invite Your Team</h3>
        <p className="text-xs text-text-muted mt-0.5">
          Add your sales agents to the organization. You can skip this by clicking next.
        </p>
      </div>

      {error && <Alert type="error" message={error} />}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
          {invites.map((invite, index) => (
            <div key={index} className="flex flex-col gap-2 sm:flex-row sm:items-end border-b border-border-light pb-3 last:border-0">
              <div className="flex-1">
                <label className="block text-xs font-medium text-text-secondary mb-1">Full Name</label>
                <Input
                  type="text"
                  placeholder="John Doe"
                  value={invite.fullName}
                  onChange={(e) => handleInputChange(index, 'fullName', e.target.value)}
                  required={invite.email.trim() !== ''}
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-text-secondary mb-1">Email Address</label>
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
                  className="p-2 text-text-muted hover:text-error transition-colors shrink-0"
                  aria-label="Remove member"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addInviteField}
          className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 transition-colors"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Another Member
        </button>

        <div className="pt-2">
          <Button
            type="submit"
            fullWidth
            isLoading={isPending}
            className="h-11 text-base font-semibold"
          >
            {invites.some(i => i.email.trim() !== '') ? 'Invite & Continue' : 'Skip Team Invite'}
          </Button>
        </div>
      </form>
    </div>
  );
}
