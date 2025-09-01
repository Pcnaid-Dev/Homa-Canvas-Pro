/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { ProductAsset, PlacedProduct } from '../types';

interface PropertiesModalProps {
    product: ProductAsset;
    placement: PlacedProduct['placement'];
    onClose: () => void;
    onUpdate: (updates: Partial<PlacedProduct['placement']>) => void;
    onCommit: () => void;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const PropertiesModal: React.FC<PropertiesModalProps> = ({ product, placement, onClose, onUpdate, onCommit }) => {
    
    const handleNumericChange = (field: keyof PlacedProduct['placement'], value: string) => {
        const numericValue = parseFloat(value);
        if (!isNaN(numericValue)) {
            onUpdate({ [field]: numericValue });
        }
    };
    
    const handleClose = () => {
        onCommit(); // Commit changes when closing the modal
        onClose();
    };

    return (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={handleClose}
          aria-modal="true"
          role="dialog"
        >
            <div 
              className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 md:p-8 relative transform transition-all"
              onClick={(e) => e.stopPropagation()}
              role="document"
            >
                <button 
                  onClick={handleClose}
                  className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-800 transition-colors z-10"
                  aria-label="Close modal"
                >
                    <CloseIcon />
                </button>
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-extrabold text-zinc-800">Edit Properties</h2>
                </div>
                
                <div className="space-y-4">
                    <div className="bg-zinc-100 rounded-lg p-2 mb-4">
                        <img 
                            src={product.preview.url} 
                            alt={product.name} 
                            className="max-w-full max-h-40 mx-auto object-contain"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-zinc-500 uppercase">Product Name</label>
                        <p className="text-zinc-800">{product.name}</p>
                    </div>
                    
                    <div className="border-t border-zinc-200 pt-4 mt-4">
                        <h3 className="font-semibold text-zinc-800 mb-2">Transform</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                             <div>
                                <label htmlFor="x-input" className="text-zinc-500">X Position (%)</label>
                                <input 
                                    id="x-input"
                                    type="number"
                                    step="0.1"
                                    value={placement.xPercent.toFixed(1)}
                                    onChange={(e) => handleNumericChange('xPercent', e.target.value)}
                                    className="w-full p-2 border border-zinc-300 rounded-lg mt-1"
                                />
                            </div>
                            <div>
                                <label htmlFor="y-input" className="text-zinc-500">Y Position (%)</label>
                                <input 
                                    id="y-input"
                                    type="number"
                                    step="0.1"
                                    value={placement.yPercent.toFixed(1)}
                                    onChange={(e) => handleNumericChange('yPercent', e.target.value)}
                                    className="w-full p-2 border border-zinc-300 rounded-lg mt-1"
                                />
                            </div>
                        </div>
                        <div className="space-y-4 text-sm mt-4">
                             <div>
                                <label htmlFor="scale-input" className="text-zinc-500 flex justify-between">
                                    <span>Scale</span>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={placement.scale.toFixed(2)}
                                        onChange={(e) => handleNumericChange('scale', e.target.value)}
                                        className="w-20 p-1 border border-zinc-300 rounded"
                                    />
                                </label>
                                <input 
                                    id="scale-input"
                                    type="range" 
                                    min="0.1"
                                    max="3"
                                    step="0.01"
                                    value={placement.scale} 
                                    onChange={(e) => handleNumericChange('scale', e.target.value)}
                                    className="w-full h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer mt-1" />
                            </div>
                            <div>
                                <label htmlFor="rotation-input" className="text-zinc-500 flex justify-between">
                                    <span>Rotation (&deg;)</span>
                                     <input
                                        type="number"
                                        step="1"
                                        value={Math.round(placement.rotation)}
                                        onChange={(e) => handleNumericChange('rotation', e.target.value)}
                                        className="w-20 p-1 border border-zinc-300 rounded"
                                    />
                                </label>
                                <div className="relative">
                                     <input 
                                        id="rotation-input"
                                        type="range"
                                        min="0"
                                        max="360"
                                        step="1"
                                        value={placement.rotation}
                                        onChange={(e) => handleNumericChange('rotation', e.target.value)}
                                        className="w-full h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer mt-1" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PropertiesModal;