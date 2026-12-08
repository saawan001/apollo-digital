import React from 'react';
import { Link } from 'react-router-dom';

interface LegalPlaceholderPageProps {
  title: string;
}

export const LegalPlaceholderPage: React.FC<LegalPlaceholderPageProps> = ({ title }) => {
  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-4">
        <span className="inline-block rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
          Placeholder Document
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="text-sm leading-relaxed text-slate-600">
          This is a placeholder {title.toLowerCase()} page for the Apollos Digital product
          demonstration. Final legal terms and privacy disclosures will be published prior to
          commercial deployment.
        </p>
        <div className="pt-4">
          <Link to="/" className="text-sm font-medium text-blue-600 hover:underline">
            ← Return to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
};

