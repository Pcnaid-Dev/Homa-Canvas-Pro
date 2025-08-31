/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useRef, useEffect } from 'react';
import { Project } from '../types';

interface TopBarProps {
    project: Project;
    onUpdateProjectName: (name: string) => void;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
    activeTab: 'scene' | 'shopping-list';
    onTabChange: (tab: 'scene' | 'shopping-list') => void;
    onSave: () => void;
    onSaveAs: () => void;
    onLoad: () => void;
    onNewProject: () => void;
    onExport: () => void;
    onShowHistory: () => void;
    isLeftSidebarOpen: boolean;
}

const TopBar: React.FC<TopBarProps> = ({ 
    project, onUpdateProjectName, onUndo, onRedo, canUndo, canRedo, activeTab, onTabChange,
    onSave, onSaveAs, onLoad, onNewProject, onExport, onShowHistory, isLeftSidebarOpen
}) => {
    const [isSaving, setIsSaving] = useState(false);
    const [isFileMenuOpen, setIsFileMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const handleSave = () => {
        setIsSaving(true);
        onSave();
        setTimeout(() => setIsSaving(false), 1000);
    };
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsFileMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const tabClasses = (tabName: 'scene' | 'shopping-list') => `
        px-4 py-2 rounded-md text-sm font-semibold transition-colors
        ${activeTab === tabName ? 'bg-[#003da5] text-white' : 'text-zinc-600 hover:bg-zinc-100'}
    `;
    
    return (
        <header className={`flex-shrink-0 bg-white h-16 flex items-center justify-between border-b border-zinc-200 shadow-sm z-20 transition-all duration-300 px-4`}>
            <div className="flex items-center gap-6">
                <input
                    type="text"
                    value={project.name}
                    onChange={(e) => onUpdateProjectName(e.target.value)}
                    className="text-lg font-semibold text-zinc-800 bg-transparent focus:outline-none focus:ring-2 focus:ring-[#003da5] rounded px-2 py-1 -ml-2 w-48 truncate"
                    aria-label="Project Name"
                />
            </div>
            <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 p-1 bg-zinc-100 rounded-lg">
                <button onClick={() => onTabChange('scene')} className={tabClasses('scene')}>
                    Scene
                </button>
                <button onClick={() => onTabChange('shopping-list')} className={tabClasses('shopping-list')}>
                    Shopping List
                </button>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
                <button 
                    onClick={onUndo} disabled={!canUndo} 
                    className="px-3 py-1.5 text-zinc-700 disabled:text-zinc-400 disabled:cursor-not-allowed text-sm font-semibold hover:bg-zinc-100 rounded-md transition-colors"
                >Undo</button>
                <button 
                    onClick={onRedo} disabled={!canRedo} 
                    className="px-3 py-1.5 text-zinc-700 disabled:text-zinc-400 disabled:cursor-not-allowed text-sm font-semibold hover:bg-zinc-100 rounded-md transition-colors"
                >Redo</button>
                
                <div className="relative" ref={menuRef}>
                    <button 
                        onClick={() => setIsFileMenuOpen(prev => !prev)}
                        className="px-4 py-2 bg-zinc-100 text-zinc-800 rounded-lg font-semibold text-sm hover:bg-zinc-200 transition-all"
                    >
                        File
                    </button>
                    {isFileMenuOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-zinc-200 py-1">
                            <button onClick={() => { onNewProject(); setIsFileMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100">New Project</button>
                            <div className="h-px bg-zinc-200 my-1"></div>
                            <button onClick={() => { handleSave(); setIsFileMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100">{isSaving ? 'Saved!' : 'Save Project'}</button>
                            <button onClick={() => { onSaveAs(); setIsFileMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100">Save As...</button>
                            <button onClick={() => { onLoad(); setIsFileMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100">Load Project...</button>
                             <button onClick={() => { onShowHistory(); setIsFileMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100">View History</button>
                            <div className="h-px bg-zinc-200 my-1"></div>
                            <button onClick={() => { onExport(); setIsFileMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100">Export Project</button>
                            <button onClick={() => { setIsFileMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100">Help</button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default TopBar;
