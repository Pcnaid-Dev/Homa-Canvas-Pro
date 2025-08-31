/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useCallback, useState } from 'react';

interface SceneUploaderProps {
    id: string;
    onFileSelect: (file: File) => void;
    imageUrl: string | null; // Keep for potential future use, though unused in current flow
}

const UploadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-zinc-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);


const SceneUploader: React.FC<SceneUploaderProps> = ({ id, onFileSelect }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) onFileSelect(file);
    };

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
            onFileSelect(file);
        }
    }, [onFileSelect]);

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };
    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };
    
    return (
        <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`w-full p-8 bg-white border-2 border-dashed rounded-xl transition-colors ${isDragging ? 'border-[#003da5] bg-blue-50' : 'border-zinc-300'}`}
        >
            <input type="file" id={id} ref={inputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            <input type="file" id={`${id}-camera`} ref={cameraInputRef} onChange={handleFileChange} accept="image/*" capture="environment" className="hidden" />
            
            <div className="text-center">
                 <UploadIcon />
                 <p className="text-zinc-500 mb-6">Drag and drop your scene here, or choose an option below.</p>
                 <div className="flex flex-col sm:flex-row gap-4 justify-center">
                     <button
                         onClick={() => inputRef.current?.click()}
                         className="flex-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold py-3 px-4 rounded-lg transition-colors border border-zinc-300"
                     >
                         Upload from Device
                     </button>
                     <button
                         onClick={() => cameraInputRef.current?.click()}
                         className="flex-1 bg-[#003da5] hover:bg-opacity-90 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                     >
                         Take a Picture
                     </button>
                 </div>
            </div>
        </div>
    );
};

export default SceneUploader;
