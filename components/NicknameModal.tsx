'use client';

import { useState, useEffect } from 'react';

interface NicknameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (nickname: string) => void;
  address: string;
}

export default function NicknameModal({ isOpen, onClose, onSubmit, address }: NicknameModalProps) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && address) {
      // Try to load existing nickname from localStorage
      const storedNickname = localStorage.getItem(`nickname-${address}`);
      if (storedNickname) {
        setNickname(storedNickname);
      }
    }
  }, [isOpen, address]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate nickname
    const trimmed = nickname.trim();

    if (trimmed.length < 3) {
      setError('Nickname must be at least 3 characters');
      return;
    }

    if (trimmed.length > 16) {
      setError('Nickname must be at most 16 characters');
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
      setError('Nickname can only contain letters, numbers, and underscores');
      return;
    }

    // Save to localStorage
    localStorage.setItem(`nickname-${address}`, trimmed);

    // Submit
    onSubmit(trimmed);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-gray-900 border-2 border-green-500 rounded-lg p-8 max-w-md w-full mx-4 shadow-2xl shadow-green-500/20">
        <h2 className="text-3xl font-bold text-green-400 mb-2 text-center">
          Choose Your Nickname
        </h2>
        <p className="text-gray-400 text-sm mb-6 text-center">
          Enter a nickname to identify yourself in the race
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                setError('');
              }}
              placeholder="Enter nickname..."
              className="w-full px-4 py-3 bg-gray-800 border-2 border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
              autoFocus
              maxLength={16}
            />
            <p className="text-xs text-gray-500 mt-2">
              3-16 characters, letters, numbers, and underscores only
            </p>
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-green-600 hover:bg-green-500 text-white rounded-lg font-semibold transition-colors shadow-lg shadow-green-500/30"
            >
              Confirm
            </button>
          </div>
        </form>

        <p className="text-xs text-gray-500 mt-4 text-center">
          Connected: {address.slice(0, 6)}...{address.slice(-4)}
        </p>
      </div>
    </div>
  );
}
