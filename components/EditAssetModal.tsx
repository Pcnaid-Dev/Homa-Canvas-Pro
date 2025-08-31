/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { ProductAsset, StoredImage } from '../types';
import Spinner from './Spinner';

interface EditAssetModalProps {
  product: ProductAsset;
  onClose: () => void;
  onSave: (productId: string, prompt: string, imageToEdit: StoredImage) => Promise<void>;
  isLoading: boolean;
  loadingMessage: string;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const EditAssetModal: React.FC<EditAssetModalProps> = ({ product, onClose, onSave, isLoading, loadingMessage }) => {
    const [prompt, setPrompt] = useState('');
    const [currentPreview, setCurrentPreview] = useState<StoredImage>(product.preview);
    const [sessionHistory, setSessionHistory] = useState<StoredImage[]>([]);
    const [activeTab, setActiveTab] = useState<'edit' | 'history'>('edit');
    
    useEffect(() => {
      // When the product prop updates (e.g., after an AI save), reset the preview to the latest version.
      setCurrentPreview(product.preview);
    }, [product]);

    const handleSave = async () => {
        if (!prompt.trim()) return;
        setSessionHistory(prev => [...prev, currentPreview]); // Save current state before editing
        await onSave(product.id, prompt, currentPreview);
        setPrompt(''); // Clear prompt on successful save
    };

    const handleUndo = () => {
        if (sessionHistory.length > 0) {
            const lastVersion = sessionHistory[sessionHistory.length - 1];
            setCurrentPreview(lastVersion);
            setSessionHistory(prev => prev.slice(0, -1));
        }
    };
    
    const handleRevertToVersion = (version: StoredImage) => {
        setCurrentPreview(version);
        setActiveTab('edit');
    };

    const handleModalContentClick = (e: React.MouseEvent) => {
        e.stopPropagation();
    };
    
    const tabClass = (tabName: 'edit' | 'history') => 
    `flex-1 py-2 text-center text-sm font-semibold cursor-pointer transition-colors border-b-2 ${
        activeTab === tabName 
        ? 'text-[#003da5] border-[#003da5]'
        : 'text-zinc-500 border-transparent hover:text-zinc-800'
    }`;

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
              onClick={handleModalContentClick}
              role="document"
            >
                <button 
                  onClick={onClose}
                  className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-800 transition-colors z-10"
                  aria-label="Close modal"
                >
                    <CloseIcon />
                </button>
                <div className="text-center mb-4 flex-shrink-0">
                    <h2 className="text-2xl font-extrabold text-zinc-800">Edit Product Asset</h2>
                    <p className="text-zinc-600 mt-1">Describe the change you'd like to make to "{product.name}".</p>
                </div>
                
                <div className="flex border-b border-zinc-200 mb-4">
                    <button onClick={() => setActiveTab('edit')} className={tabClass('edit')}>Edit</button>
                    <button onClick={() => setActiveTab('history')} className={tabClass('history')}>History</button>
                </div>

                <div className="flex-grow overflow-y-auto">
                    {activeTab === 'edit' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="flex flex-col items-center justify-center bg-zinc-100 rounded-lg p-4">
                                <p className="text-sm font-semibold text-zinc-700 mb-2">Current Version</p>
                                <img src={currentPreview.url} alt={`Current version of ${product.name}`} className="max-w-full max-h-64 object-contain" />
                                <button onClick={handleUndo} disabled={sessionHistory.length === 0} className="mt-2 text-sm text-[#003da5] font-semibold disabled:text-zinc-400">Undo Last Change</button>
                            </div>
                            <div className="flex flex-col">
                                <label htmlFor="edit-prompt" className="font-semibold text-zinc-700 mb-2">
                                    Edit Prompt
                                </label>
                                <textarea
                                    id="edit-prompt"
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    placeholder="e.g., 'change the fabric to a dark blue velvet' or 'make it from oak wood'"
                                    className="w-full flex-grow p-3 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-[#003da5] focus:border-[#003da5] transition-colors"
                                    rows={5}
                                />
                                 <p className="text-xs text-zinc-500 mt-2">The AI will generate a new version based on your description.</p>
                            </div>
                        </div>
                    )}
                    {activeTab === 'history' && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {[...product.versions].reverse().map((version, index) => (
                                <div key={version.id} className="group relative border rounded-lg p-2 hover:border-[#003da5] cursor-pointer" onClick={() => handleRevertToVersion(version)}>
                                    <img src={version.url} alt={`Version ${product.versions.length - index}`} className="w-full aspect-square object-contain bg-zinc-100 rounded-md" />
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <p className="text-white font-bold text-sm">Revert</p>
                                    </div>
                                    <p className="text-xs text-center text-zinc-500 mt-1">Version {product.versions.length - index}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="mt-8 flex-shrink-0 flex justify-end items-center gap-4">
                     {isLoading && (
                        <div className="flex items-center gap-2 text-zinc-600">
                            <Spinner />
                            <span>{loadingMessage}</span>
                        </div>
                    )}
                    <button
                        onClick={onClose}
                        disabled={isLoading}
                        className="px-4 py-2 text-zinc-700 disabled:opacity-50 text-sm font-semibold hover:bg-zinc-100 rounded-md transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isLoading || !prompt.trim() || activeTab !== 'edit'}
                        className="px-6 py-2 bg-[#003da5] text-white rounded-lg font-semibold text-sm hover:bg-opacity-90 transition-all disabled:bg-opacity-50 disabled:cursor-not-allowed"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditAssetModal;