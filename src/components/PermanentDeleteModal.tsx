// src/components/PermanentDeleteModal.tsx
import React, { useState } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { Property } from '../types';

interface PermanentDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: Property | null;
  onConfirm: () => void;
}

export const PermanentDeleteModal: React.FC<PermanentDeleteModalProps> = ({
  isOpen,
  onClose,
  property,
  onConfirm
}) => {
  const [typedConfirmation, setTypedConfirmation] = useState('');

  if (!isOpen || !property) return null;

  const isConfirmed = typedConfirmation.trim().toUpperCase() === 'DELETE';

  return (
    <div className="fixed inset-0 bg-neutral-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-red-500/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
        <div className="flex items-center space-x-3 text-red-500">
          <AlertTriangle className="w-6 h-6 flex-shrink-0" />
          <h3 className="text-base font-bold text-white">Permanently Delete Property?</h3>
        </div>

        <p className="text-xs text-neutral-300 leading-relaxed">
          You are about to permanently delete <strong>{property.title}</strong> ({property.masterReference}).
          This action cannot be undone and will remove all associated media references.
        </p>

        <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 text-xs text-neutral-400">
          Type <span className="text-red-400 font-mono font-bold">DELETE</span> to confirm permanent deletion:
          <input
            type="text"
            value={typedConfirmation}
            onChange={(e) => setTypedConfirmation(e.target.value)}
            placeholder="Type DELETE..."
            className="w-full mt-2 bg-neutral-800 border border-neutral-700 rounded p-2 text-white font-mono text-xs focus:outline-none focus:border-red-500"
          />
        </div>

        <div className="pt-2 flex justify-end space-x-2 text-xs">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-neutral-800 text-neutral-300 rounded font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (isConfirmed) {
                onConfirm();
                onClose();
              }
            }}
            disabled={!isConfirmed}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Confirm Deletion</span>
          </button>
        </div>
      </div>
    </div>
  );
};
