/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { Suggestion } from '../types';

interface SuggestionBarProps {
    suggestions: Suggestion[];
    onSuggestionClick: (suggestion: Suggestion) => void;
}

const SuggestionBar: React.FC<SuggestionBarProps> = ({ suggestions, onSuggestionClick }) => {
    if (suggestions.length === 0) {
        return null;
    }

    return (
        <div className="absolute bottom-4 lg:bottom-8 left-0 right-0 w-full max-w-sm md:max-w-2xl lg:max-w-4xl mx-auto px-4 z-20">
            <div className="flex gap-2 justify-start md:justify-center p-2 bg-white/80 backdrop-blur-md rounded-xl shadow-lg overflow-x-auto scrollbar-hide">
                {suggestions.map((s, i) => (
                    <button
                        key={i}
                        onClick={() => onSuggestionClick(s)}
                        className="flex-shrink-0 px-4 py-2 bg-zinc-50 text-zinc-800 rounded-lg text-sm font-medium hover:bg-zinc-200 hover:scale-105 transition-all whitespace-nowrap"
                    >
                        ✨ {s.suggestion}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default SuggestionBar;