import { useState } from 'react';

const DeleteAccountModal = ({ isOpen, onClose, onConfirm, deleteLoading }) => {
  const [confirmText, setConfirmText] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-md transform overflow-hidden rounded-2xl bg-gray-900 p-6 text-left shadow-xl transition-all border border-red-900/40">
          
          {/* Warning Icon */}
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/20">
            <svg 
              className="h-6 w-6 text-red-500" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
              />
            </svg>
          </div>

          {/* Title */}
          <div className="mt-4 text-center">
            <h3 className="text-lg font-semibold text-white">
              Delete Account
            </h3>
            <p className="mt-2 text-sm text-gray-400">
              This action cannot be undone. This will permanently delete your account
              and remove all your uploaded files from our servers.
            </p>
          </div>

          {/* Warning Box */}
          <div className="mt-4 rounded-lg bg-red-500/10 border border-red-500/20 p-4">
            <div className="flex">
              <div className="flex-0">
                <svg 
                  className="h-5 w-5 text-red-500" 
                  viewBox="0 0 20 20" 
                  fill="currentColor"
                >
                  <path 
                    fillRule="evenodd" 
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" 
                    clipRule="evenodd" 
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-400">
                  <span className="font-medium">Warning:</span> This action is permanent and cannot be reversed.
                </p>
              </div>
            </div>
          </div>

          {/* Confirmation Input */}
          <div className="mt-4">
            <label 
              htmlFor="confirm" 
              className="block text-sm font-medium text-gray-300"
            >
              Type <span className="font-mono font-bold text-red-500">DELETE</span> to confirm
            </label>
            <input
              type="text"
              id="confirm"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="mt-2 block w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white placeholder-gray-500 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
              placeholder="DELETE"
              autoFocus
            />
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-3 sm:space-x-reverse">
            <button
              type="button"
              onClick={onClose}
              className="mt-3 inline-flex w-full justify-center rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm font-medium text-gray-300 shadow-sm hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:ring-offset-gray-900 sm:mt-0 sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={confirmText !== 'DELETE' || deleteLoading}
              className={`inline-flex w-full justify-center rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-900 sm:w-auto ${
                confirmText === 'DELETE' && !deleteLoading
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-red-600/50 cursor-not-allowed'
              }`}
            >
              {deleteLoading ? (
                <>
                  <svg 
                    className="mr-2 h-4 w-4 animate-spin text-white" 
                    fill="none" 
                    viewBox="0 0 24 24"
                  >
                    <circle 
                      className="opacity-25" 
                      cx="12" 
                      cy="12" 
                      r="10" 
                      stroke="currentColor" 
                      strokeWidth="4"
                    />
                    <path 
                      className="opacity-75" 
                      fill="currentColor" 
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Deleting...
                </>
              ) : (
                'Delete Account'
              )}
            </button>
          </div>

          {/* Help Text */}
          <p className="mt-4 text-xs text-center text-gray-500">
            This will log you out immediately and cannot be undone.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DeleteAccountModal;