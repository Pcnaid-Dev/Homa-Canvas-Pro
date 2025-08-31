/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { ProductAsset } from '../types';
import EditableText from './EditableText';
import AddToCollectionPopover from './AddToCollectionPopover';

interface ObjectCardProps {
    product: ProductAsset;
    isSelected: boolean;
    collections: Record<string, string[]>;
    onClick?: () => void;
    onEdit?: () => void;
    onDuplicate?: () => void;
    onDelete?: () => void;
    onUpdateName: (name: string) => void;
    onAddToCollection: (collectionName: string) => void;
    onCreateCollection: (collectionName: string) => void;
    isDraggable?: boolean;
    showCategory?: boolean;
}

const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
);
const DuplicateIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M7 9a2 2 0 012-2h6a2 2 0 012 2v6a2 2 0 01-2 2H9a2 2 0 01-2-2V9z" /><path d="M5 3a2 2 0 00-2 2v6a2 2 0 002 2V5h6a2 2 0 00-2-2H5z" /></svg>
);
const DeleteIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
);

const AddToCollectionIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM14 11h-1v-1a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2z" /></svg>
);


const ObjectCard: React.FC<ObjectCardProps> = (props) => {
    const { 
        product, isSelected, collections, onClick, onEdit, onDuplicate, onDelete, 
        onUpdateName, onAddToCollection, onCreateCollection, isDraggable = false, showCategory = true
    } = props;
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    
    const cardClasses = `
        bg-white rounded-lg border transition-all duration-200 group relative
        ${onClick || isDraggable ? 'cursor-pointer hover:shadow-lg hover:border-[#003da5]' : ''}
        ${isSelected ? 'border-2 border-[#003da5] shadow-xl scale-105' : 'border-zinc-200'}
    `;

    const handleActionClick = (e: React.MouseEvent, action?: () => void) => {
        e.stopPropagation();
        action?.();
    };
    
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
        if (!isDraggable) return;
        e.dataTransfer.setData("productId", product.id);
    };

    return (
        <div 
            className={cardClasses} 
            onClick={onClick}
            draggable={isDraggable}
            onDragStart={handleDragStart}
        >
            <div className="absolute top-2 right-2 z-20 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {onEdit && <button title="Edit Product" onClick={(e) => handleActionClick(e, onEdit)} className="p-2 bg-white/70 backdrop-blur-sm rounded-full text-zinc-700 hover:bg-white hover:text-[#003da5] transition-all" aria-label={`Edit ${product.name}`}><EditIcon /></button>}
                {onDuplicate && <button title="Duplicate Product" onClick={(e) => handleActionClick(e, onDuplicate)} className="p-2 bg-white/70 backdrop-blur-sm rounded-full text-zinc-700 hover:bg-white hover:text-[#003da5] transition-all" aria-label={`Duplicate ${product.name}`}><DuplicateIcon /></button>}
                {onDelete && <button title="Delete Product" onClick={(e) => handleActionClick(e, onDelete)} className="p-2 bg-white/70 backdrop-blur-sm rounded-full text-zinc-700 hover:bg-white hover:text-red-600 transition-all" aria-label={`Delete ${product.name}`}><DeleteIcon /></button>}
                
                <div className="relative">
                    <button title="Add to Collection" onClick={(e) => { e.stopPropagation(); setIsPopoverOpen(prev => !prev); }} className="p-2 bg-white/70 backdrop-blur-sm rounded-full text-zinc-700 hover:bg-white hover:text-[#003da5] transition-all" aria-label={`Add ${product.name} to collection`}><AddToCollectionIcon /></button>
                    {isPopoverOpen && (
                        <AddToCollectionPopover
                            collections={collections}
                            productId={product.id}
                            onAddToCollection={(collectionName) => {
                                onAddToCollection(collectionName);
                                setIsPopoverOpen(false);
                            }}
                            onCreateCollection={(collectionName) => {
                                onCreateCollection(collectionName);
                                onAddToCollection(collectionName);
                                setIsPopoverOpen(false);
                            }}
                            onClose={() => setIsPopoverOpen(false)}
                        />
                    )}
                </div>
            </div>

            <div className="aspect-square w-full bg-zinc-100 flex items-center justify-center p-2">
                <img src={product.preview.url} alt={product.name} className="max-w-full max-h-full object-contain" />
            </div>
            <div className="p-3 bg-white">
                <EditableText initialValue={product.name} onSave={onUpdateName} />
                {showCategory && <p className="text-xs text-zinc-500 bg-zinc-100 inline-block px-2 py-0.5 rounded-full mt-1">{product.category}</p>}
            </div>
        </div>
    );
};

export default ObjectCard;