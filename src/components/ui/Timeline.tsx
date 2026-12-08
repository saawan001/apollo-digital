import React from 'react';

export interface TimelineItem {
  id: string;
  title: string;
  timestamp: string;
  description?: string;
  location?: string;
  actor?: string;
  highlight?: boolean;
}

interface TimelineProps {
  items: TimelineItem[];
}

export const Timeline: React.FC<TimelineProps> = ({ items }) => {
  if (items.length === 0) {
    return <p className="text-xs text-slate-500">No history events recorded yet.</p>;
  }

  return (
    <ol className="relative space-y-4 border-l border-slate-200 ml-2.5 pl-5">
      {items.map((item, index) => {
        const isLatest = item.highlight ?? index === 0;
        return (
          <li key={item.id} className="relative">
            <span
              className={`absolute -left-[25px] top-1 flex h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                isLatest ? 'bg-blue-600' : 'bg-slate-300'
              }`}
            />
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
              <p className={`text-sm font-medium ${isLatest ? 'text-slate-900' : 'text-slate-700'}`}>
                {item.title}
              </p>
              <time className="text-[11px] font-mono tabular-nums text-slate-400">
                {item.timestamp}
              </time>
            </div>
            {item.description && (
              <p className="mt-0.5 text-xs text-slate-600">{item.description}</p>
            )}
            {(item.location || item.actor) && (
              <p className="mt-1 text-[11px] text-slate-400">
                {[item.location, item.actor].filter(Boolean).join(' • ')}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
};

