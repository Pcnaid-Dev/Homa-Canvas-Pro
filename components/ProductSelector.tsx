/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useRef } from 'react';
import { ProductAsset } from '../types';
import ObjectCard from './ObjectCard';
import CollectionsPanel from './CollectionsPanel';
import SidebarTab from './SidebarTab';

interface SidePanelProps {
    isOpen: boolean;
    onToggle: () => void;
    products: ProductAsset[];
    collections: Record<string, string[]>;
    onAddProduct: (file: File) => void;
    activeProductId: string | null;
    onSelectProduct: (id: string | null) => void;
    onEditProduct: (id: string) => void;
    onCreateCollection: (name: string) => void;
    onAddProductToCollection: (productId: string, collectionName: string) => void;
    onGenerateProduct: () => void;
    onDuplicateProduct: (id: string) => void;
    onDeleteProduct: (id: string) => void;
    onUpdateProductName: (productId: string, newName: string) => void;
}

const SidePanel: React.FC<SidePanelProps> = (props) => {
    const { 
        isOpen, onToggle, products, onAddProduct, activeProductId, onSelectProduct, onEditProduct,
        onGenerateProduct, onDuplicateProduct, onDeleteProduct, onUpdateProductName,
        collections, onCreateCollection, onAddProductToCollection
     } = props;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [activeTab, setActiveTab] = useState<'products' | 'collections'>('products');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onAddProduct(file);
        }
        if (e.target) e.target.value = ''; // Reset input to allow re-uploading the same file
    };

    const tabClass = (tabName: 'products' | 'collections') => 
        `flex-1 py-2 text-center text-sm font-semibold cursor-pointer transition-colors border-b-2 ${
            activeTab === tabName 
            ? 'text-[#003da5] border-[#003da5]'
            : 'text-zinc-500 border-transparent hover:text-zinc-800'
        }`;
    
    return (
        <div className={`relative flex-shrink-0 transition-all duration-300 ease-in-out ${isOpen ? 'w-80' : 'w-14'}`}>
            <SidebarTab side="left" isOpen={isOpen} onClick={onToggle} />
            <aside className={`h-full w-80 bg-white border-r border-zinc-200 flex flex-col transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-4 border-b border-zinc-200">
                    <h2 className="text-xl font-bold text-[#003da5]">Inventory</h2>
                </div>
                <div className="flex border-b border-zinc-200">
                    <button onClick={() => setActiveTab('products')} className={tabClass('products')}>Products</button>
                    <button onClick={() => setActiveTab('collections')} className={tabClass('collections')}>Collections</button>
                </div>
                
                <div className="flex-grow overflow-y-auto">
                    {activeTab === 'products' && (
                        <div className="p-4 grid grid-cols-2 gap-4">
                            {products.length === 0 ? (
                                <div className="col-span-2 text-center text-zinc-500 text-sm mt-8">
                                    <p>Your product inventory is empty.</p>
                                    <p className="mt-2">Click "Add Product" to get started.</p>
                                </div>
                            ) : (
                               products.map(product => (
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
                                        isDraggable={true}
                                    />
                                ))
                            )}
                        </div>
                    )}
                    {activeTab === 'collections' && (
                        <CollectionsPanel 
                            products={products}
                            collections={collections}
                            activeProductId={activeProductId}
                            onSelectProduct={onSelectProduct}
                            onEditProduct={onEditProduct}
                            onCreateCollection={onCreateCollection}
                            onAddProductToCollection={onAddProductToCollection}
                            onDuplicateProduct={onDuplicateProduct}
                            onDeleteProduct={onDeleteProduct}
                            onUpdateProductName={onUpdateProductName}
                        />
                    )}
                </div>

                <div className="p-4 border-t border-zinc-200 space-y-2">
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/png, image/jpeg" className="hidden" />
                    <button
                        onClick={onGenerateProduct}
                        className="w-full bg-[#003da5] hover:bg-opacity-90 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                    >
                        + Generate Product
                    </button>
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold py-3 px-4 rounded-lg transition-colors border border-zinc-300"
                    >
                        + Add Product from File
                    </button>
                </div>
            </aside>
        </div>
    );
};

export default SidePanel;
