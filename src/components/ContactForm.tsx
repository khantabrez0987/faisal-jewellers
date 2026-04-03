'use client';

import { useState } from 'react';
import { ContactFormData } from '@/types';

export function ContactForm() {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitted(true);
        setFormData({ name: '', email: '', subject: '', message: '' });
        setTimeout(() => setSubmitted(false), 3000);
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="mb-3 block text-sm font-black uppercase tracking-[0.14em] text-[color:var(--ink)]">
          Your Name
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className="w-full rounded-2xl border border-[color:var(--line)] bg-white px-5 py-3 text-[color:var(--ink)] outline-none transition-all duration-300 placeholder:text-[color:var(--muted)] focus:border-[color:var(--ink)]"
          placeholder="Your name"
        />
      </div>

      <div>
        <label className="mb-3 block text-sm font-black uppercase tracking-[0.14em] text-[color:var(--ink)]">
          Email Address
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          className="w-full rounded-2xl border border-[color:var(--line)] bg-white px-5 py-3 text-[color:var(--ink)] outline-none transition-all duration-300 placeholder:text-[color:var(--muted)] focus:border-[color:var(--ink)]"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label className="mb-3 block text-sm font-black uppercase tracking-[0.14em] text-[color:var(--ink)]">
          Subject
        </label>
        <input
          type="text"
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          required
          className="w-full rounded-2xl border border-[color:var(--line)] bg-white px-5 py-3 text-[color:var(--ink)] outline-none transition-all duration-300 placeholder:text-[color:var(--muted)] focus:border-[color:var(--ink)]"
          placeholder="How can we help?"
        />
      </div>

      <div>
        <label className="mb-3 block text-sm font-black uppercase tracking-[0.14em] text-[color:var(--ink)]">
          Message
        </label>
        <textarea
          name="message"
          value={formData.message}
          onChange={handleChange}
          required
          rows={5}
          className="w-full resize-none rounded-2xl border border-[color:var(--line)] bg-white px-5 py-3 text-[color:var(--ink)] outline-none transition-all duration-300 placeholder:text-[color:var(--muted)] focus:border-[color:var(--ink)]"
          placeholder="Tell us what you need."
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-[color:var(--ink)] py-4 text-sm font-black uppercase tracking-[0.18em] text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[color:var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? 'Sending' : 'Send Message'}
      </button>

      {submitted && (
        <div className="rounded-2xl border border-[color:var(--line)] bg-white px-6 py-4 text-center font-semibold text-[color:var(--ink)]">
          Thank you. We&apos;ll get back to you within one business day.
        </div>
      )}
    </form>
  );
}
