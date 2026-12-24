import { useState, type FormEvent } from 'react';
import { PhoneCall, Mail, Building2 } from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import { Button } from '../../components/shared/Button';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';
import { SectionHeader } from '../../components/shared/SectionHeader';

interface ContactPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ContactPage({ onNavigate }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General inquiry');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [validated, setValidated] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setValidated(false);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please enter your name, email address, and message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setValidated(true);
  };

  return (
    <div className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow="Contact Us"
              title="Start a conversation about student safety on your campus."
              description="Reach out with questions about the sAIve me platform, institutional collaboration, student safety feedback, or technical architecture."
            />

            <div className="mt-10 divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
              <div className="flex items-start gap-3.5 py-5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF5F5] text-[#E53945]">
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#17233A]">
                    Active emergencies
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#4B5B73]">
                    Do not use this contact form for urgent situations. Call Nigeria&apos;s emergency line{' '}
                    <span className="font-mono font-semibold text-[#17233A] tabular-nums">112</span>{' '}
                    or your campus security desk directly.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#17233A]">
                    Universities &amp; polytechnics
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#4B5B73]">
                    Exploring campus deployment or safe-zone planning? Review the dedicated universities page.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('/universities')}
                    className="mt-2 text-sm font-medium text-[#185ADB] hover:text-[#1348B5]"
                  >
                    Visit Universities page
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#17233A]">
                    Contact delivery status
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#4B5B73]">
                    Email routing and database persistence will be connected alongside Supabase during backend setup.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F7F9FC] p-7 sm:p-8">
              <h2 className="text-xl font-bold text-[#17233A]">Send a message</h2>
              <p className="mt-1 text-sm text-[#4B5B73]">
                Complete the fields below to verify message formatting.
              </p>

              <div className="mt-5">
                <IntegrationNotice
                  title="Message backend not connected"
                  description="This contact form performs local validation only. No email or database record is transmitted in this foundational build."
                />
              </div>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-fullname"
                      className="block text-sm font-medium text-[#17233A]"
                    >
                      Full name
                    </label>
                    <input
                      id="contact-fullname"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-[#17233A]"
                    >
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-sm font-medium text-[#17233A]"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] focus:border-[#185ADB] focus:outline-none"
                  >
                    <option>General inquiry</option>
                    <option>University partnership discussion</option>
                    <option>Student safety feedback</option>
                    <option>Technical &amp; security question</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-[#17233A]"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share how we can help or what you would like to discuss..."
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm font-medium text-[#C92A35]">
                    {error}
                  </p>
                )}

                {validated && (
                  <p
                    role="status"
                    className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#17233A]"
                  >
                    Validation passed for <span className="font-semibold">{topic}</span>. No message was transmitted because the backend contact endpoint is not connected yet.
                  </p>
                )}

                <Button type="submit" className="w-full sm:w-auto">
                  Validate Message
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
