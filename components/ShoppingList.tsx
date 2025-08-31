/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { ShoppingListItem } from '../types';
import Spinner from './Spinner';

interface ShoppingListProps {
    items: ShoppingListItem[];
    isLoading: boolean;
}

const ShoppingList: React.FC<ShoppingListProps> = ({ items, isLoading }) => {
    
    const handleExport = () => {
        if (items.length === 0) return;

        const headers = ["Name", "Category", "Vendor", "Price", "Currency", "Product URL", "Source"];
        const csvRows = [headers.join(",")];

        for (const item of items) {
            const values = [
                `"${item.name.replace(/"/g, '""')}"`,
                `"${item.category.replace(/"/g, '""')}"`,
                `"${item.vendor.replace(/"/g, '""')}"`,
                item.price ?? '',
                item.currency,
                item.productUrl,
                item.sources?.[0]?.uri ?? ''
            ];
            csvRows.push(values.join(","));
        }

        const csvString = csvRows.join("\n");
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", "shopping-list.csv");
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (isLoading) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center text-white">
                <Spinner />
                <p className="mt-4 text-lg">Generating your shopping list...</p>
            </div>
        );
    }
    
    if (items.length === 0) {
        return (
            <div className="w-full h-full flex items-center justify-center text-center text-zinc-300">
                <p>Your shopping list is empty. <br />Add some products to your scene to get started.</p>
            </div>
        );
    }

    const total = items.reduce((acc, item) => acc + (item.price || 0), 0);

    return (
        <div className="w-full h-full max-w-4xl mx-auto bg-white rounded-lg shadow-xl text-zinc-800 overflow-hidden flex flex-col">
            <header className="p-6 border-b border-zinc-200 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-extrabold text-[#003da5]">Your Shopping List</h1>
                    <p className="text-zinc-600 mt-1">Found online based on the items in your scene.</p>
                </div>
                <button 
                    onClick={handleExport}
                    className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold rounded-lg transition-colors border border-zinc-300"
                >
                    Export List
                </button>
            </header>
            <main className="flex-grow overflow-y-auto p-6 space-y-4">
                {items.map((item, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 border border-zinc-200 rounded-lg">
                        <div className="w-24 h-24 bg-zinc-100 rounded-md flex-shrink-0 flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div className="flex-grow">
                            <h3 className="font-bold text-lg">{item.name}</h3>
                            <p className="text-sm text-zinc-500">{item.category} from <span className="font-semibold text-zinc-700">{item.vendor}</span></p>
                            
                            {item.sources?.[0]?.uri && (
                                 <a 
                                    href={item.sources[0].uri} target="_blank" rel="noopener noreferrer" 
                                    className="text-xs text-[#003da5] hover:underline"
                                >
                                    Source: {item.sources[0].title || item.sources[0].uri}
                                </a>
                            )}
                        </div>
                        <div className="text-right flex-shrink-0">
                            <p className="font-bold text-xl text-[#003da5]">{item.price ? `${item.currency}${item.price.toFixed(2)}` : 'N/A'}</p>
                            <a 
                                href={item.productUrl} target="_blank" rel="noopener noreferrer" 
                                className="mt-1 inline-block px-3 py-1 bg-zinc-100 text-zinc-800 text-xs font-semibold rounded-full hover:bg-zinc-200 transition"
                            >
                                View Product
                            </a>
                        </div>
                    </div>
                ))}
            </main>
            <footer className="p-6 border-t border-zinc-200 bg-zinc-50 flex justify-end items-center gap-4">
                <span className="text-lg font-semibold">Estimated Total:</span>
                <span className="text-2xl font-bold text-[#003da5]">{total.toFixed(2)}</span>
            </footer>
        </div>
    );
};

export default ShoppingList;