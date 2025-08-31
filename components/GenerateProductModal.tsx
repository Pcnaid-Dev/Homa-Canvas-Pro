/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import Spinner from './Spinner';

interface GenerateProductModalProps {
  onClose: () => void;
  onGenerate: (prompt: string, category: string) => Promise<void>;
  isLoading: boolean;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const GenerateProductModal: React.FC<GenerateProductModalProps> = ({ onClose, onGenerate, isLoading }) => {
    const [prompt, setPrompt] = useState('');
    const [category, setCategory] = useState('Decor');
    const categories = ["Bed", "Side Table", "Lamp", "Rug", "Art", "Decor", "Chair", "Sofa", "Table", "Plant", "Other"];

    const handleGenerate = async () => {
        if (!prompt.trim()) return;
        await onGenerate(prompt, category);
    };

    return (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={onClose}
          aria-modal="true"
          role="dialog"
        >
            <div 
              className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 md:p-8 relative transform transition-all flex flex-col"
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
                    <h2 className="text-2xl font-extrabold text-zinc-800">Generate Product with AI</h2>
                    <p className="text-zinc-600 mt-1">Describe the product you want to create.</p>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label htmlFor="generate-prompt" className="font-semibold text-zinc-700 mb-2 block">
                            Prompt
                        </label>
                        <textarea
                            id="generate-prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., 'a small, round, modern oak side table' or 'a large abstract painting with blue and gold tones'"
                            className="w-full p-3 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-[#003da5] focus:border-[#003da5] transition-colors"
                            rows={4}
                        />
                    </div>
                     <div>
                        <label htmlFor="generate-category" className="font-semibold text-zinc-700 mb-2 block">
                            Category
                        </label>
                        <select
                            id="generate-category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full p-3 border border-zinc-300 rounded-lg bg-white focus:ring-2 focus:ring-[#003da5] focus:border-[#003da5] transition-colors"
                        >
                            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                </div>

                <div className="mt-8 flex-shrink-0 flex justify-end items-center gap-4">
                     {isLoading && (
                        <div className="flex items-center gap-2 text-zinc-600">
                            <Spinner />
                            <span>Generating...</span>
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
                        onClick={handleGenerate}
                        disabled={isLoading || !prompt.trim()}
                        className="px-6 py-2 bg-[#003da5] text-white rounded-lg font-semibold text-sm hover:bg-opacity-90 transition-all disabled:bg-opacity-50 disabled:cursor-not-allowed"
                    >
                        Generate
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GenerateProductModal;
