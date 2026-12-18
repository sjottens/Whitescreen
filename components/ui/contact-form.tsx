'use client';

import { useState } from 'react';
import { useFormToken } from '@/lib/use-form-token';
import { useTurnstile } from '@/lib/use-turnstile';

interface ContactFormProps {
  labels: {
    emailLabel: string;
    messageLabel: string;
    sendButton: string;
    successMessage: string;
    errorMessage: string;
    sendingMessage: string;
  };
}

export default function ContactForm({ labels }: ContactFormProps) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  // Spam protection (checked by /api/contact): a honeypot field real visitors
  // never see, and a signed token fetched when the form appears.
  const [website, setWebsite] = useState('');
  const { token, refresh: refreshToken } = useFormToken();
  const turnstile = useTurnstile('contact');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !message.trim()) {
      setErrorMsg('Please fill in all fields');
      setStatus('error');
      return;
    }

    if (!token) {
      setErrorMsg('The form is still loading. Please try again in a moment.');
      setStatus('error');
      return;
    }

    if (!turnstile.token) {
      setErrorMsg(
        turnstile.failed
          ? 'The security check could not load. Please reload the page and try again.'
          : 'Please wait for the security check above the button to finish.'
      );
      setStatus('error');
      return;
    }

    setStatus('sending');
    setErrorMsg('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          message,
          website,
          token,
          turnstileToken: turnstile.token,
        }),
      });
      // Tokens are single-use; get fresh ones for a retry or a next message.
      refreshToken();
      turnstile.reset();

      if (response.ok) {
        setStatus('success');
        setEmail('');
        setMessage('');
        // Reset success message after 5 seconds
        setTimeout(() => setStatus('idle'), 5000);
      } else {
        const errorData = await response.json();
        setErrorMsg(errorData.message || 'Failed to send message');
        setStatus('error');
      }
    } catch (err) {
      refreshToken();
      turnstile.reset();
      setErrorMsg('An error occurred. Please try again.');
      setStatus('error');
      console.error('Contact form error:', err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full max-w-2xl mx-auto">
      <div className="mb-6">
        <label htmlFor="email" className="block text-lg font-semibold text-slate-900 mb-2">
          {labels.emailLabel}
        </label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-slate-900 placeholder-slate-700 bg-white"
          disabled={status === 'sending'}
          required
        />
      </div>

      <div className="mb-6">
        <label htmlFor="message" className="block text-lg font-semibold text-slate-900 mb-2">
          {labels.messageLabel}
        </label>
        <textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help?"
          rows={6}
          className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-slate-900 placeholder-slate-700 bg-white"
          disabled={status === 'sending'}
          required
        />
      </div>

      {/* Honeypot: hidden from people and screen readers, filled in by bots. */}
      <div aria-hidden="true" className="absolute left-[-10000px] h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input
          type="text"
          id="website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {/* Cloudflare Turnstile; fixed height so the form doesn't jump when it appears. */}
      <div ref={turnstile.containerRef} className="mb-6 min-h-[65px]" />

      {status === 'error' && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-slate-900 font-semibold">
          {errorMsg}
        </div>
      )}

      {status === 'success' && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-slate-900 font-semibold">
          {labels.successMessage}
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'sending'}
        className="w-full px-6 py-3 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-400 text-white font-semibold rounded-lg transition-colors"
      >
        {status === 'sending' ? labels.sendingMessage : labels.sendButton}
      </button>
    </form>
  );
}
