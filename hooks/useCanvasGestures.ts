/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { useCallback, CSSProperties } from 'react';

// This hook is now a placeholder to ensure the canvas remains locked and not movable.
// All pan and zoom functionality has been removed.
export const useCanvasGestures = () => {
    
    const setContainerRef = useCallback((node: HTMLDivElement | null) => {
        // No-op: We are not adding any event listeners.
    }, []);

    const canvasStyle: CSSProperties = {
        transform: 'none', // Ensures no transformation is applied
    };

    return { containerRef: setContainerRef, canvasStyle };
};
