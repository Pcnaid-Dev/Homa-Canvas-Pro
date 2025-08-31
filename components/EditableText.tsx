/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useRef } from 'react';

interface EditableTextProps {
    initialValue: string;
    onSave: (newValue: string) => void;
}

const EditableText: React.FC<EditableTextProps> = ({ initialValue, onSave }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [value, setValue] = useState(initialValue);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isEditing) {
            inputRef.current?.focus();
            inputRef.current?.select();
        }
    }, [isEditing]);
    
    useEffect(() => {
        setValue(initialValue);
    }, [initialValue]);

    const handleSave = () => {
        if (value.trim() && value.trim() !== initialValue) {
            onSave(value.trim());
        } else {
            setValue(initialValue); // Revert if empty or unchanged
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSave();
        } else if (e.key === 'Escape') {
            setValue(initialValue);
            setIsEditing(false);
        }
    };

    if (isEditing) {
        return (
            <input
                ref={inputRef}
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                className="font-semibold text-zinc-800 truncate text-sm bg-zinc-100 border border-zinc-300 rounded p-1 w-full focus:outline-none focus:ring-2 focus:ring-[#003da5]"
                onClick={e => e.stopPropagation()}
            />
        );
    }

    return (
        <h4 
            className="font-semibold text-zinc-800 truncate text-sm p-1 rounded hover:bg-zinc-100 cursor-text"
            onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
            }}
            title="Click to edit name"
        >
            {value}
        </h4>
    );
};

export default EditableText;