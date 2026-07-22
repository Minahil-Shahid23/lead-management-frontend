'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useBusinessOnboarding } from '@/hooks/onboarding/useBusinessOnboarding';
import { updateOrganizationSettings } from '@/services/settings.service';
import axios from 'axios';

interface BusinessInfoFormProps {
  initialData?: {
    name?: string;
    industry?: string;
    companySize?: string;
    timezone?: string;
    location?: string;
  };
  onSuccess?: () => void;
  isSettingsMode?: boolean;
}

interface NominatimSuggestion {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

function LocationPinIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
    </svg>
  );
}

export default function BusinessInfoForm({ initialData, onSuccess, isSettingsMode = false }: BusinessInfoFormProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [industry, setIndustry] = useState(initialData?.industry || 'Technology');
  const [companySize, setCompanySize] = useState(initialData?.companySize || 'ONE_TO_TEN');
  const [timezone, setTimezone] = useState(initialData?.timezone || 'Asia/Karachi');
  const [address, setAddress] = useState(initialData?.location || '');
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Address autocomplete states
  const [suggestions, setSuggestions] = useState<NominatimSuggestion[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const locationInputRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const { mutate: submitBusinessInfo, isPending: isOnboardingPending } = useBusinessOnboarding();

  // Fetch address suggestions from Nominatim API with debounce
  const fetchAddressSuggestions = useCallback(async (query: string) => {
    if (!query.trim() || query.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoadingSuggestions(true);
    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`
      );
      setSuggestions(response.data);
      setShowSuggestions(response.data.length > 0);
    } catch (error) {
      console.error('Error fetching address suggestions:', error);
      setSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setIsLoadingSuggestions(false);
    }
  }, []);

  // Debounced input handler
  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAddress(value);
    
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    debounceTimerRef.current = setTimeout(() => {
      fetchAddressSuggestions(value);
    }, 300);
  };

  // Handle suggestion selection
  const handleSuggestionClick = (suggestion: NominatimSuggestion) => {
    setAddress(suggestion.display_name);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  // Click outside handler to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (locationInputRef.current && !locationInputRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return alert('Please enter your company name');

    const payload = {
      name,
      industry,
      companySize,
      timezone,
      location: address || undefined
    };

    // 🟢 Settings Page Flow: Direct PATCH to Settings API
    if (isSettingsMode) {
      setIsSavingSettings(true);
      try {
        await updateOrganizationSettings(payload);
        alert('Business information updated successfully!');
        onSuccess?.();
      } catch (error: any) {
        alert(error.response?.data?.message || error.response?.data?.error || 'Error updating settings!');
      } finally {
        setIsSavingSettings(false);
      }
      return;
    }

    // 🟡 Initial Onboarding Flow
    submitBusinessInfo(payload, {
      onSuccess: (res) => {
        if (res.success) {
          alert('Business information updated successfully!');
          onSuccess?.();
        }
      },
      onError: (error: any) => {
        alert(error.response?.data?.message || error.response?.data?.error || 'Error saving business information!');
      }
    });
  };

  const isPending = isSettingsMode ? isSavingSettings : isOnboardingPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left">
      <div className="mb-2">
        <h2 className="text-xl font-semibold text-text">Business Information</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Update your organization details.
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
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center" ref={locationInputRef}>
          <div className="flex-1 relative">
            <Input
              type="text"
              value={address}
              onChange={handleAddressChange}
              onFocus={() => {
                if (suggestions.length > 0) setShowSuggestions(true);
              }}
              placeholder="Type address or detect..."
              leftIcon={<LocationPinIcon />}
            />
            
            {/* Suggestions Dropdown */}
            {showSuggestions && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-border-light rounded-lg shadow-lg max-h-60 overflow-y-auto">
                {isLoadingSuggestions ? (
                  <div className="flex items-center justify-center py-3 text-sm text-text-secondary">
                    <svg className="animate-spin h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Loading suggestions...
                  </div>
                ) : suggestions.length > 0 ? (
                  suggestions.map((suggestion) => (
                    <button
                      key={suggestion.place_id}
                      type="button"
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full text-left px-4 py-2.5 text-sm text-text hover:bg-gray-50 transition-colors border-b border-border-light last:border-b-0"
                    >
                      <div className="flex items-start gap-2">
                        <LocationPinIcon />
                        <span className="truncate">{suggestion.display_name}</span>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-3 text-sm text-text-secondary">
                    No suggestions found
                  </div>
                )}
              </div>
            )}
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
          {isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
}
