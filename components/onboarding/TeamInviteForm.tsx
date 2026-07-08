'use client';

import { useState } from 'react';
import axios from 'axios';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface TeamInviteFormProps {
  onNext: () => void;
}

interface InviteInput {
  email: string;
  fullName: string;
}

export default function TeamInviteForm({ onNext }: TeamInviteFormProps) {
  // Shuru me ek khali row dikhayen ge input ke liye
  const [invites, setInvites] = useState<InviteInput[]>([{ email: '', fullName: '' }]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // ➕ Naya Agent add karne ke liye row barhana
  const addInviteField = () => {
    if (invites.length >= 20) return alert('You can invite a maximum of 20 members at once.');
    setInvites([...invites, { email: '', fullName: '' }]);
  };

  // ❌ Kisi row ko delete karna
  const removeInviteField = (index: number) => {
    const updated = invites.filter((_, i) => i !== index);
    setInvites(updated);
  };

  // ✍️ Input change handle karna
  const handleInputChange = (index: number, field: keyof InviteInput, value: string) => {
    const updated = [...invites];
    updated[index][field] = value;
    setInvites(updated);
  };

  // 🚀 Form Submit Function
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Filter out completely empty rows if any
    const validInvites = invites.filter(inv => inv.email.trim() !== '');

    try {
      const token = localStorage.getItem('token');
      
      // Shakir ke standard endpoint par POST request bhejna
      const res = await axios.post(
        'http://localhost:3000/api/v1/onboarding/team',
        { invites: validInvites }, // Agar ye array khali [] bhi hoga, toh backend isey skip maan lega
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.status === 200 || res.status === 409) {
        // Note: 409 ka matlab partial success hai (kuch emails conflict me hain par baqi ho gaye)
        onNext(); // Hamein direct Step 4 (Lead Import) par le jaye ga
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to process team invitations.');
    } finally {
      setIsLoading(false);
    }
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

        {/* ➕ Add More Row Button */}
        <button
          type="button"
          onClick={addInviteField}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition"
        >
          + Add Another Member
        </button>

        {/* Action Buttons */}
        <div className="pt-3">
          <Button
            type="submit"
            isLoading={isLoading}
            className="w-full h-11 text-base font-semibold shadow-md bg-blue-600 hover:bg-blue-700 text-white"
          >
            {invites.some(i => i.email !== '') ? 'Invite & Continue' : 'Skip Team Invite ⏭️'}
          </Button>
        </div>
      </form>
    </div>
  );
}