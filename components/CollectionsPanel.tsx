/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
import { ProductAsset } from '../types';
import ObjectCard from './ObjectCard';

interface CollectionsPanelProps {
    products: ProductAsset[];
    collections: Record<string, string[]>;
    activeProductId: string | null;
    onSelectProduct: (id: string | null) => void;
    onEditProduct: (id: string) => void;
    onCreateCollection: (name: string) => void;
    onAddProductToCollection: (productId: string, collectionName: string) => void;
    onDuplicateProduct: (id: string) => void;
    onDeleteProduct: (id: string) => void;
    onUpdateProductName: (productId: string, newName: string) => void;
}

const CollectionsPanel: React.FC<CollectionsPanelProps> = (props) => {
    const { products, collections, activeProductId, onSelectProduct, onEditProduct, onCreateCollection, onAddProductToCollection, onDuplicateProduct, onDeleteProduct, onUpdateProductName } = props;
    const [newCollectionName, setNewCollectionName] = useState('');
    const [dragOverCollection, setDragOverCollection] = useState<string | null>(null);

    const handleCreateCollection = () => {
        if (newCollectionName.trim()) {
            onCreateCollection(newCollectionName.trim());
            setNewCollectionName('');
        }
    };
    
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>, collectionName: string) => {
        e.preventDefault();
        setDragOverCollection(collectionName);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragOverCollection(null);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, collectionName: string) => {
        e.preventDefault();
        setDragOverCollection(null);
        const productId = e.dataTransfer.getData("productId");
        if (productId) {
            onAddProductToCollection(productId, collectionName);
        }
    };

    const collectionNames = Object.keys(collections).sort();

    return (
        <div className="p-4 space-y-6">
            <div>
                <div className="flex gap-2">
                    <input 
                        type="text"
                        value={newCollectionName}
                        onChange={(e) => setNewCollectionName(e.target.value)}
                        placeholder="New collection name"
                        className="flex-grow p-2 border border-zinc-300 rounded-lg text-sm focus:ring-2 focus:ring-[#003da5]"
                    />
                    <button 
                        onClick={handleCreateCollection}
                        className="px-4 py-2 bg-[#003da5] text-white rounded-lg font-semibold text-sm hover:bg-opacity-90 transition-all disabled:bg-opacity-50"
                        disabled={!newCollectionName.trim()}
                    >
                        Create
                    </button>
                </div>
            </div>
            <div className="space-y-4">
                {collectionNames.length === 0 && <p className="text-sm text-zinc-500 text-center pt-4">No collections yet. Create one above!</p>}
                {collectionNames.map(name => {
                    const productIds = collections[name] || [];
                    const collectionProducts = productIds.map(id => products.find(p => p.id === id)).filter((p): p is ProductAsset => !!p);

                    return (
                        <div key={name}>
                            <div 
                                onDragOver={(e) => handleDragOver(e, name)}
                                onDragLeave={handleDragLeave}
                                onDrop={(e) => handleDrop(e, name)}
                                className={`p-2 rounded-lg transition-colors ${dragOverCollection === name ? 'bg-blue-100' : ''}`}
                            >
                                <h3 className="font-bold text-zinc-800 text-lg mb-2">{name}</h3>
                                {collectionProducts.length === 0 ? (
                                    <p className="text-sm text-zinc-500 pl-2">
                                        Drag products here to add them.
                                    </p>
                                ) : (
                                    <div className="grid grid-cols-2 gap-2">
                                        {collectionProducts.map(product => (
                                             <ObjectCard
                                                key={product.id}
                                                product={product}
                                                isSelected={product.id === activeProductId}
                                                collections={collections}
                                                onClick={() => onSelectProduct(activeProductId === product.id ? null : product.id)}
                                                onEdit={() => onEditProduct(product.id)}
                                                onDuplicate={() => onDuplicateProduct(product.id)}
                                                onDelete={() => onDeleteProduct(product.id)}
                                                onUpdateName={(newName) => onUpdateProductName(product.id, newName)}
                                                onAddToCollection={(collectionName) => onAddProductToCollection(product.id, collectionName)}
                                                onCreateCollection={onCreateCollection}
                                                isDraggable={false} // Can't drag from within a collection
                                                showCategory={false} // Don't show category tag here
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CollectionsPanel;