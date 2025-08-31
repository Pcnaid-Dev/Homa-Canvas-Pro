/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useRef, useEffect } from 'react';

interface AddToCollectionPopoverProps {
    collections: Record<string, string[]>;
    productId: string;
    onAddToCollection: (collectionName: string) => void;
    onCreateCollection: (collectionName: string) => void;
    onClose: () => void;
}

const AddToCollectionPopover: React.FC<AddToCollectionPopoverProps> = ({ collections, productId, onAddToCollection, onCreateCollection, onClose }) => {
    const [newCollectionName, setNewCollectionName] = useState('');
    const popoverRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    const handleCreate = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (newCollectionName.trim()) {
            onCreateCollection(newCollectionName.trim());
        }
    };

    const handleSelect = (e: React.MouseEvent, collectionName: string) => {
        e.stopPropagation();
        onAddToCollection(collectionName);
    };

    const existingCollections = Object.keys(collections).filter(name => !collections[name].includes(productId));

    return (
        <div
            ref={popoverRef}
            className="absolute right-full top-0 mr-2 w-48 bg-white rounded-md shadow-lg border border-zinc-200 p-2 z-20"
            onClick={(e) => e.stopPropagation()}
        >
            <h4 className="text-xs font-bold text-zinc-500 uppercase px-2 mb-2">Add to...</h4>
            <div className="max-h-32 overflow-y-auto mb-2">
                {existingCollections.length > 0 ? (
                    existingCollections.map(name => (
                        <button
                            key={name}
                            onClick={(e) => handleSelect(e, name)}
                            className="block w-full text-left px-2 py-1 text-sm text-zinc-700 hover:bg-zinc-100 rounded"
                        >
                            {name}
                        </button>
                    ))
                ) : <p className="px-2 py-1 text-sm text-zinc-500">No other collections.</p>}
            </div>
            <div className="border-t border-zinc-200 pt-2">
                 <input 
                    type="text"
                    value={newCollectionName}
                    onChange={(e) => setNewCollectionName(e.target.value)}
                    placeholder="New collection..."
                    className="w-full p-1 border border-zinc-300 rounded text-sm focus:ring-1 focus:ring-[#003da5]"
                />
                <button
                    onClick={handleCreate}
                    disabled={!newCollectionName.trim()}
                    className="w-full mt-1 px-2 py-1 bg-[#003da5] text-white rounded font-semibold text-sm hover:bg-opacity-90 disabled:bg-opacity-50"
                >
                    Create & Add
                </button>
            </div>
        </div>
    );
};

export default AddToCollectionPopover;