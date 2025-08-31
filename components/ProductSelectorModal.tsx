/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useRef } from 'react';
import { StoredImage } from '../types';

interface ProductSelectorModalProps {
    image: StoredImage;
    onSelectPoint: (point: { x: number, y: number }) => void;
    onClose: () => void;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const ProductSelectorModal: React.FC<ProductSelectorModalProps> = ({ image, onSelectPoint, onClose }) => {
    const imageRef = useRef<HTMLImageElement>(null);

    const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
        if (!imageRef.current) return;
        
        const rect = imageRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const xPercent = (x / imageRef.current.offsetWidth) * 100;
        const yPercent = (y / imageRef.current.offsetHeight) * 100;
        
        onSelectPoint({ x: xPercent, y: yPercent });
    };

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
                <div className="text-center mb-4 flex-shrink-0">
                    <h2 className="text-2xl font-extrabold text-zinc-800">Select Your Product</h2>
                    <p className="text-zinc-600 mt-1">We couldn't automatically detect the item. Please click on the product you'd like to add.</p>
                </div>

                <div className="flex-grow flex items-center justify-center bg-zinc-100 rounded-lg overflow-hidden">
                    <img
                        ref={imageRef}
                        src={image.url}
                        alt="Select a product"
                        className="max-w-full max-h-full object-contain cursor-crosshair"
                        onClick={handleImageClick}
                    />
                </div>
            </div>
        </div>
    );
};

export default ProductSelectorModal;