import React from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export default function Modal({ open, onClose, children }: ModalProps) {
    if (!open) return null;
  
    return (
      <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
        <div className="bg-white rounded-xl p-6 w-[500px] shadow-lg">
          <button
            className="float-right text-gray-500"
            onClick={onClose}
          >
            ✕
          </button>
          {children}
        </div>
      </div>
    );
  }