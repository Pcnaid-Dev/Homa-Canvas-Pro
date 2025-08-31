/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

interface SidebarTabProps {
    side: 'left';
    isOpen: boolean;
    onClick: () => void;
}

const ChevronIcon: React.FC<{ direction: 'left' | 'right' }> = ({ direction }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        {direction === 'left' ? (
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
        ) : (
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
        )}
    </svg>
);


const SidebarTab: React.FC<SidebarTabProps> = ({ side, isOpen, onClick }) => {
    const baseClasses = "absolute top-1/2 -translate-y-1/2 z-30 bg-white hover:bg-zinc-100 text-zinc-700 hover:text-[#003da5] shadow-lg border border-zinc-200 transition-all duration-300 ease-in-out flex items-center justify-center cursor-pointer";

    const sideClasses = `right-0 translate-x-full rounded-r-lg`;

    const chevronDirection = isOpen ? 'left' : 'right';

    return (
        <div 
            onClick={onClick}
            className={`${baseClasses} ${sideClasses}`}
            style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', width: '40px', height: '140px' }}
            aria-label={`${isOpen ? 'Close' : 'Open'} Inventory panel`}
        >
            <div className="flex items-center gap-2 transform rotate-180">
                <span className="font-semibold text-sm">Inventory</span>
                <ChevronIcon direction={chevronDirection} />
            </div>
        </div>
    );
};

export default SidebarTab;
