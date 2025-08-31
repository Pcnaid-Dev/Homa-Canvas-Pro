/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

interface TutorialOverlayProps {
    onDismiss: () => void;
}

const ArrowIcon = ({ pointingLeft }: { pointingLeft?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-12 w-12 ${pointingLeft ? 'transform scale-x-[-1]' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
    </svg>
);

const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ onDismiss }) => {
    return (
        <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-start p-8 animate-fade-in"
            onClick={onDismiss}
        >
            {/* Left Arrow */}
            <div className="flex items-center gap-4 text-white max-w-xs text-center">
                <div className="animate-bounce-x">
                    <ArrowIcon />
                </div>
                <p className="text-lg font-semibold">Click here to open your product inventory.</p>
            </div>
        </div>
    );
};

export default TutorialOverlay;
