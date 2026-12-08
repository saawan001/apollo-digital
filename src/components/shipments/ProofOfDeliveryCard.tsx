import React from 'react';
import { CheckCircle2, FileImage, PenTool } from 'lucide-react';
import type { ProofOfDelivery } from '../../types/logistics';

interface ProofOfDeliveryCardProps {
  pod?: ProofOfDelivery;
  onRecordClick?: () => void;
  canRecord?: boolean;
}

export const ProofOfDeliveryCard: React.FC<ProofOfDeliveryCardProps> = ({
  pod,
  onRecordClick,
  canRecord = false,
}) => {
  if (!pod) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/50 p-5 text-center">
        <p className="text-xs font-medium text-slate-700">Proof of Delivery Not Yet Recorded</p>
        <p className="mt-1 text-[11px] text-slate-500">
          POD details become available once the shipment is confirmed delivered.
        </p>
        {canRecord && onRecordClick && (
          <button
            type="button"
            onClick={onRecordClick}
            className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Record Delivery Confirmation
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-emerald-200/80 bg-white p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-semibold text-slate-900">Proof of Delivery</h3>
        </div>
        <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
          Confirmed (Sample Data)
        </span>
      </div>

      <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
        <div>
          <dt className="text-slate-500">Recipient Name</dt>
          <dd className="mt-0.5 font-medium text-slate-900">{pod.recipientName}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Delivery Date & Time</dt>
          <dd className="mt-0.5 font-mono text-slate-900 tabular-nums">{pod.deliveredAt}</dd>
        </div>
        {pod.notes && (
          <div className="sm:col-span-2">
            <dt className="text-slate-500">Delivery Notes</dt>
            <dd className="mt-0.5 text-slate-700">{pod.notes}</dd>
          </div>
        )}
      </dl>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 p-3 text-center">
          <PenTool className="mx-auto h-4 w-4 text-slate-400" />
          <p className="mt-1.5 text-[11px] font-medium text-slate-700">
            Sample Signature Placeholder
          </p>
          <p className="text-[10px] text-slate-400">
            Prototype display only — no live signature capture
          </p>
        </div>
        <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 p-3 text-center">
          <FileImage className="mx-auto h-4 w-4 text-slate-400" />
          <p className="mt-1.5 text-[11px] font-medium text-slate-700">
            Sample Delivery Photo Placeholder
          </p>
          <p className="text-[10px] text-slate-400">
            {pod.sampleAttachmentLabel ?? 'Prototype display only — no uploaded file'}
          </p>
        </div>
      </div>
    </div>
  );
};

