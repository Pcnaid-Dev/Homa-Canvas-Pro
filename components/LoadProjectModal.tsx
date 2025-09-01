/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { Project } from '../types';

interface LoadProjectModalProps {
  projects: Project[];
  onLoadProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onClose: () => void;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const DeleteIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);


const LoadProjectModal: React.FC<LoadProjectModalProps> = ({ projects, onLoadProject, onClose, onDeleteProject }) => {
    const sortedProjects = [...projects].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    return (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={onClose}
          aria-modal="true"
          role="dialog"
        >
            <div 
              className="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6 md:p-8 relative transform transition-all flex flex-col"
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
                    <h2 className="text-2xl font-extrabold text-zinc-800">Load Project</h2>
                    <p className="text-zinc-600 mt-1">Select a project to continue your design.</p>
                </div>
                
                <div className="flex-grow overflow-y-auto pr-2 space-y-3">
                    {sortedProjects.length === 0 ? (
                        <p className="text-center text-zinc-500 py-8">No saved projects found.</p>
                    ) : (
                        sortedProjects.map(p => (
                            <div key={p.id} className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg group">
                                <div 
                                    onClick={() => onLoadProject(p.id)}
                                    className="flex-grow cursor-pointer"
                                >
                                    <h3 className="font-semibold text-zinc-800 group-hover:text-[#003da5] transition-colors">{p.name}</h3>
                                    <p className="text-sm text-zinc-500">
                                        Last saved: {new Date(p.updatedAt).toLocaleString()}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => onLoadProject(p.id)}
                                        className="px-4 py-2 bg-[#003da5] text-white rounded-lg font-semibold text-sm hover:bg-opacity-90 transition-all"
                                    >
                                        Load
                                    </button>
                                     <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteProject(p.id);
                                        }}
                                        className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                                        title="Delete project"
                                        aria-label={`Delete project ${p.name}`}
                                    >
                                        <DeleteIcon />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default LoadProjectModal;