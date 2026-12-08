import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Copy, Info } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessType, setBusinessType] = useState('Courier & Delivery');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [validated, setValidated] = useState(false);
  const [copied, setCopied] = useState(false);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Full name is required.';
    if (!company.trim()) next.company = 'Company name is required.';
    if (!email.trim()) {
      next.email = 'Work email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!message.trim()) next.message = 'Please describe your logistics workflow or inquiry.';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setValidated(true);
  };

  const handleCopySummary = () => {
    const summary = [
      `Name: ${name}`,
      `Company: ${company}`,
      `Email: ${email}`,
      phone ? `Phone: ${phone}` : null,
      `Business Type: ${businessType}`,
      `Message: ${message}`,
    ]
      .filter(Boolean)
      .join('\n');
    navigator.clipboard?.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const inputClass = (err?: string) =>
    `w-full rounded-md border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 ${
      err
        ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500'
        : 'border-slate-200 bg-white focus:border-blue-500 focus:ring-blue-500'
    }`;

  return (
    <div className="bg-[#F7F9FC] py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-cobalt-600">
            Consultation & Demo
          </p>
          <h1 className="mt-2 font-[var(--font-display)] text-3xl font-bold tracking-tight text-slate-900">
            Book a platform consultation
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Share your delivery, brokerage, or freight-forwarding requirements to prepare a
            tailored walkthrough—or explore the interactive prototype directly.
          </p>
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-600" />
          <p>
            <strong className="text-slate-900">Integration-Ready Form:</strong> Input validation
            is active on the frontend. No external email or CRM submission endpoint is connected in
            this environment.
          </p>
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          {validated ? (
            <div className="space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <span className="inline-block rounded bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                  Validated Locally — No Submission Endpoint Connected
                </span>
                <h2 className="mt-2.5 font-[var(--font-display)] text-lg font-bold text-slate-900">
                  Consultation Request Prepared
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Your inquiry passed validation and is ready to be wired to a backend API or email
                  service. Nothing was transmitted externally.
                </p>
              </div>

              <dl className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500">Name</dt>
                  <dd className="font-medium text-slate-900">{name}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Company</dt>
                  <dd className="font-medium text-slate-900">{company}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Work Email</dt>
                  <dd className="font-mono text-slate-900">{email}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Business Type</dt>
                  <dd className="font-medium text-slate-900">{businessType}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-slate-500">Message</dt>
                  <dd className="mt-0.5 text-slate-800">{message}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied Summary' : 'Copy Request Summary'}
                </button>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-md bg-navy-950 px-4 py-2 text-xs font-medium text-white hover:bg-navy-800"
                >
                  Open Interactive Platform
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setValidated(false)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  Edit Details
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1 block text-xs font-medium text-slate-700">
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Marisol Villanueva"
                    className={inputClass(errors.name)}
                  />
                  {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-company" className="mb-1 block text-xs font-medium text-slate-700">
                    Company Name *
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Pacific Retail Distribution"
                    className={inputClass(errors.company)}
                  />
                  {errors.company && (
                    <p className="mt-1 text-xs text-rose-600">{errors.company}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="mb-1 block text-xs font-medium text-slate-700">
                    Work Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.example.ph"
                    className={inputClass(errors.email)}
                  />
                  {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="contact-phone" className="mb-1 block text-xs font-medium text-slate-700">
                    Phone (optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Optional contact number"
                    className={inputClass()}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-type" className="mb-1 block text-xs font-medium text-slate-700">
                  Business Type *
                </label>
                <select
                  id="contact-type"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className={inputClass()}
                >
                  <option value="Courier & Delivery">Courier & Delivery</option>
                  <option value="Freight Broker">Freight Broker</option>
                  <option value="Freight Forwarder">Freight Forwarder</option>
                  <option value="In-House Distribution">In-House Distribution</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="mb-1 block text-xs font-medium text-slate-700">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your shipment volume, hubs, or workflows you want to evaluate..."
                  className={inputClass(errors.message)}
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-rose-600">{errors.message}</p>
                )}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-md bg-navy-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-navy-800 transition-colors"
                >
                  Prepare Consultation Request
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link to="/dashboard" className="text-xs font-medium text-cobalt-600 hover:underline">
                  Explore Interactive Platform →
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
