/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { ProductAsset } from '../types';

interface PlacementGhostProps {
    product: ProductAsset | null;
    position: { x: number, y: number } | null;
}

const PlacementGhost: React.FC<PlacementGhostProps> = ({ product, position }) => {
    if (!product || !position) return null;

    const size = 100; // Ghost size
    const aspect = product.preview.width / product.preview.height;
    const width = size;
    const height = size / aspect;

    return (
        <div 
            style={{
                position: 'absolute',
                left: position.x,
                top: position.y,
                width: `${width}px`,
                height: `${height}px`,
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
                zIndex: 100,
                opacity: 0.7,
                filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))',
                transition: 'opacity 0.2s',
            }}
        >
            <img src={product.preview.url} alt="ghost" className="w-full h-full object-contain" />
        </div>
    );
};

export default PlacementGhost;