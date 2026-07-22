'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useTeamInvite } from '@/hooks/onboarding/useTeamInvite';
import { sendTeamInvitation } from '@/services/settings.service';

interface TeamInviteFormProps {
  onSuccess?: () => void;
  isSettingsMode?: boolean;
}

interface TeamMember {
  email: string;
  role: 'SALES_AGENT' | 'ADMIN';
  fullName: string;
}

export default function TeamInviteForm({ onSuccess, isSettingsMode = false }: TeamInviteFormProps) {
  const [invites, setInvites] = useState<TeamMember[]>([{ email: '', role: 'SALES_AGENT', fullName: '' }]);
  const [error, setError] = useState('');
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const { mutate: submitTeamInvite, isPending: isOnboardingPending } = useTeamInvite();

  const handleAddInvite = () => {
    setInvites([...invites, { email: '', role: 'SALES_AGENT', fullName: '' }]);
  };

  const handleRemoveInvite = (index: number) => {
    if (invites.length > 1) {
      setInvites(invites.filter((_, i) => i !== index));
    }
  };

  const handleEmailChange = (index: number, email: string) => {
    const updated = [...invites];
    updated[index].email = email;
    setInvites(updated);
  };

  const handleFullNameChange = (index: number, fullName: string) => {
    const updated = [...invites];
    updated[index].fullName = fullName;
    setInvites(updated);
  };

  const handleRoleChange = (index: number, role: 'SALES_AGENT' | 'ADMIN') => {
    const updated = [...invites];
    updated[index].role = role;
    setInvites(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validInvites = invites.filter(inv => inv.email.trim() !== '');
    
    if (validInvites.length === 0) {
      setError('Please add at least one team member email');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalidEmails = validInvites.filter(inv => !emailRegex.test(inv.email));
    
    if (invalidEmails.length > 0) {
      setError('Please enter valid email addresses');
      return;
    }

    // 🟢 Settings Page Flow: Direct POST to Settings API
    if (isSettingsMode) {
      setIsSavingSettings(true);
      try {
        // Send invitations one by one using settings API
        for (const invite of validInvites) {
          await sendTeamInvitation({
            email: invite.email,
            role: invite.role
          });
        }
        alert(`${validInvites.length} team invitation(s) sent successfully!`);
        setInvites([{ email: '', role: 'SALES_AGENT', fullName: '' }]);
        onSuccess?.();
      } catch (error: any) {
        setError(error.response?.data?.message || error.response?.data?.error || 'Failed to send team invitations.');
      } finally {
        setIsSavingSettings(false);
      }
      return;
    }

    // 🟡 Initial Onboarding Flow
    submitTeamInvite(
      { invites: validInvites },
      {
        onSuccess: (res) => {
          if (res.success) {
            alert(`${validInvites.length} team invitation(s) sent successfully!`);
            setInvites([{ email: '', role: 'SALES_AGENT', fullName: '' }]);
            onSuccess?.();
          }
        },
        onError: (error: any) => {
          setError(error.response?.data?.message || 'Failed to send team invitations.');
        }
      }
    );
  };

  const isPending = isSettingsMode ? isSavingSettings : isOnboardingPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left">
      <div>
        <h2 className="text-xl font-semibold text-text">Team Invitations</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Invite team members to join your organization.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="space-y-3">
        {invites.map((invite, index) => (
          <div key={index} className="flex flex-col gap-3 items-start">
            <div className="flex-1 space-y-2 sm:space-y-0 sm:flex sm:gap-3 w-full">
              <Input
                type="text"
                placeholder="Full Name"
                value={invite.fullName}
                onChange={(e) => handleFullNameChange(index, e.target.value)}
                className="flex-1"
              />
              <Input
                type="email"
                placeholder="team@example.com"
                value={invite.email}
                onChange={(e) => handleEmailChange(index, e.target.value)}
                className="flex-1"
              />
              <select
                value={invite.role}
                onChange={(e) => handleRoleChange(index, e.target.value as 'SALES_AGENT' | 'ADMIN')}
                className="px-3 py-2 border border-border rounded-lg text-sm bg-surface text-text focus:outline-none focus:ring-2 focus:ring-primary-ring"
              >
                <option value="SALES_AGENT">Sales Agent</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            {invites.length > 1 && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => handleRemoveInvite(index)}
                className="shrink-0 self-end"
              >
                Remove
              </Button>
            )}
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="secondary"
        onClick={handleAddInvite}
        fullWidth
      >
        + Add Another Team Member
      </Button>

      <div className="pt-2">
        <Button
          type="submit"
          fullWidth
          disabled={isPending}
          isLoading={isPending}
        >
          {isPending ? 'Sending Invitations...' : 'Send Invitations'}
        </Button>
      </div>
    </form>
  );
}
