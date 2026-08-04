"use client";

import { useState, FormEvent } from "react";
import { useParams } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { BrandPanel } from "@/components/auth/BrandPanel";
import { capturePublicLead } from "@/services/lead.service";

function MailIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}

export default function PublicLeadFormPage() {
  const params = useParams();
  const organizationId = params.organizationId as string;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  function validate(): string | null {
    if (!fullName.trim()) return "Full name is required";
    if (!email.trim() && !phone.trim()) return "Please provide an email or phone number";
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Invalid email format";
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      await capturePublicLead({
        organizationId,
        fullName: fullName.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        message: message.trim() || undefined,
      });
      setIsSubmitted(true);
    } catch (err: any) {
      const apiErr = err?.response?.data;
      if (apiErr?.statusCode === 404) {
        setError("This form link is invalid. Please contact the business directly.");
      } else if (apiErr?.statusCode === 429) {
        setError("Too many submissions. Please try again later.");
      } else {
        setError(apiErr?.message || "Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      <BrandPanel />

      <div className="flex w-full flex-col justify-center px-4 py-12 lg:w-1/2">
        <div className="mb-8 text-center lg:hidden">
          <span className="text-lg font-semibold tracking-tight text-primary">
            LeadFlow <span className="text-accent-hover">CRM</span>
          </span>
        </div>

        <div className="mx-auto w-full max-w-sm">
          {isSubmitted ? (
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary">
                <CheckIcon />
              </div>
              <h1 className="mt-4 text-2xl font-semibold text-text">Thank you</h1>
              <p className="mt-1.5 text-sm text-text-secondary">
                We've received your request and will be in touch shortly.
              </p>
            </div>
          ) : (
            <div>
              <div className="mb-8">
                <h1 className="text-2xl font-semibold text-text">Get in touch</h1>
                <p className="mt-1.5 text-sm text-text-secondary">
                  Fill out the form below and we'll get back to you soon.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <Alert type="error" message={error} onClose={() => setError("")} />
                )}

                <Input
                  label="Full Name"
                  placeholder="Your name"
                  leftIcon={<UserIcon />}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  required
                />

                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  leftIcon={<MailIcon />}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />

                <Input
                  label="Phone"
                  type="tel"
                  placeholder="03001234567"
                  leftIcon={<PhoneIcon />}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                />

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-text-secondary">
                    Message <span className="text-text-muted">(optional)</span>
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us what you're looking for..."
                    rows={4}
                    className="block w-full rounded-lg border border-border px-3 py-2.5 text-sm text-text placeholder-text-muted transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary-ring"
                  />
                </div>

                <Button type="submit" fullWidth isLoading={isSubmitting}>
                  Submit
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}