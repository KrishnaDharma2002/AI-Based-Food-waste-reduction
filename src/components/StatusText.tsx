import React from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  PackageCheck,
  AlertCircle,
} from 'lucide-react';

type StatusValue =
  | 'Available'
  | 'Requested'
  | 'Completed'
  | 'Pending'
  | 'Approved'
  | 'Rejected';

interface StatusTextProps {
  status: StatusValue;
}

export const StatusText: React.FC<StatusTextProps> = ({ status }) => {
  switch (status) {
    case 'Available':
    case 'Approved':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#155E3D] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    case 'Completed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D28] whitespace-nowrap">
          <PackageCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    case 'Pending':
    case 'Requested':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    case 'Rejected':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C] whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5B53] whitespace-nowrap">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
  }
};
