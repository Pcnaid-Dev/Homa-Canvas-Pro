/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { HistoryLogEntry, Project } from '../types';

interface HistoryModalProps {
  historyLog: HistoryLogEntry[];
  historyStates: Project[];
  onClose: () => void;
  onRevert: (state: Project) => void;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const HistoryModal: React.FC<HistoryModalProps> = ({ historyLog, historyStates, onClose, onRevert }) => {
    
    // Create a map of history log IDs to their corresponding full project states
    const historyStateMap = new Map<string, Project>();
    historyStates.forEach(state => {
        (state.historyLog || []).forEach(log => {
            if (!historyStateMap.has(log.projectId)) {
                 historyStateMap.set(log.projectId, state);
            }
        });
    });

    return (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={onClose}
          aria-modal="true"
          role="dialog"
        >
            <div 
              className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 md:p-8 relative transform transition-all flex flex-col"
              style={{ maxHeight: '90vh' }}
              onClick={(e) => e.stopPropagation()}
              role="document"
            >
                <button 
                  onClick={onClose}
                  className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-800 transition-colors z-10"
                  aria-label="Close modal"
                >
                    <CloseIcon />
                </button>
                <div className="text-center mb-6 flex-shrink-0">
                    <h2 className="text-2xl font-extrabold text-zinc-800">Project History</h2>
                    <p className="text-zinc-600 mt-1">Select a past state to revert your project.</p>
                </div>
                
                <div className="flex-grow overflow-y-auto pr-2 space-y-2">
                     {historyLog.length === 0 ? (
                        <div className="text-center text-zinc-500 text-sm mt-8">
                            <p>Your project history will appear here.</p>
                        </div>
                    ) : (
                        [...historyLog].reverse().map(log => {
                            const stateToRevert = historyStateMap.get(log.projectId);
                            return (
                                <div key={log.id} className="p-3 border border-zinc-200 rounded-lg group hover:bg-zinc-50 transition-colors">
                                    <p className="text-sm font-semibold text-zinc-800">{log.message}</p>
                                    <div className="flex justify-between items-center mt-1">
                                        <p className="text-xs text-zinc-500">
                                            {new Date(log.timestamp).toLocaleString()}
                                        </p>
                                        {stateToRevert && (
                                             <button 
                                                onClick={() => onRevert(stateToRevert)}
                                                className="text-xs text-[#003da5] font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                Revert
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default HistoryModal;
