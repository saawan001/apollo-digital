import React from 'react';
import { NavLink } from 'react-router-dom';

export interface SectionTabItem {
  label: string;
  to: string;
  end?: boolean;
}

interface SectionTabsProps {
  items: SectionTabItem[];
}

export const SectionTabs: React.FC<SectionTabsProps> = ({ items }) => {
  return (
    <div className="mb-6 border-b border-slate-200 overflow-x-auto">
      <nav className="-mb-px flex gap-5 whitespace-nowrap" aria-label="Section navigation">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `border-b-2 py-2.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

