/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { StoredImage, UserContext } from '../types';
import { GoogleGenAI } from '@google/genai';

interface ChatProps {
    currentScene: StoredImage;
    placedProductsManifest: Array<{ name?: string; category?: string; }>;
    userContext: UserContext;
    onUpdateUserContext: (context: Partial<UserContext>) => void;
    onActionClick: (prompt: string) => void;
}

const ChatIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="currentColor">
        <path d="M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18zM18 14H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
    </svg>
);

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

interface Message {
    sender: 'user' | 'ai' | 'system';
    text: string;
    stage?: 'asking_name' | 'asking_goals';
}

const Chat: React.FC<ChatProps> = ({ currentScene, placedProductsManifest, userContext, onUpdateUserContext, onActionClick }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);
    
    const startConversation = useCallback(() => {
        if (messages.length > 0) return;

        if (!userContext.name) {
            setMessages([{ sender: 'ai', text: "Hello! I'm your AI design assistant. To make our chat more personal, what should I call you? (No pressure, you can skip this!)", stage: 'asking_name' }]);
        } else if (!userContext.goals) {
            setMessages([{ sender: 'ai', text: `Welcome back, ${userContext.name}! What are we trying to accomplish with this design today? (e.g., "make it cozy", "modern and minimalist")`, stage: 'asking_goals' }]);
        } else {
             setMessages([{ sender: 'ai', text: `Welcome back, ${userContext.name}! How can I help you with your "${userContext.goals}" design today?` }]);
        }
    }, [userContext, messages.length]);
    
    useEffect(() => {
        if(isOpen) {
            startConversation();
        }
    }, [isOpen, startConversation]);

    // Function to parse text for action buttons
    const parseMessage = (text: string) => {
        const parts = [];
        let lastIndex = 0;
        const regex = /\[ACTION:\s*([^\]]+)\]/g;
        let match;

        while ((match = regex.exec(text)) !== null) {
            if (match.index > lastIndex) {
                parts.push(text.substring(lastIndex, match.index));
            }
            parts.push({ isAction: true, prompt: match[1] });
            lastIndex = match.index + match[0].length;
        }

        if (lastIndex < text.length) {
            parts.push(text.substring(lastIndex));
        }
        return parts;
    };


    const handleSendMessage = async () => {
        if (!userInput.trim()) return;

        const newUserMessage: Message = { sender: 'user', text: userInput };
        const lastAiMessage = messages.filter(m => m.sender === 'ai').pop();
        
        setMessages(prev => [...prev, newUserMessage]);
        setUserInput('');
        setIsLoading(true);

        // Handle context-setting stages
        if (lastAiMessage?.stage === 'asking_name') {
            const name = userInput.trim();
            // A simple check to see if the user is trying to skip
            if (name.length > 1 && name.length < 25) { // Arbitrary length check
                 onUpdateUserContext({ name: name });
            }
            const nextAiMessage: Message = { sender: 'ai', text: `Great! What are we trying to accomplish with this design today? (e.g., "make it cozy", "modern and minimalist")`, stage: 'asking_goals' };
            setMessages(prev => [...prev, nextAiMessage]);
            setIsLoading(false);
            return;
        }
        if (lastAiMessage?.stage === 'asking_goals') {
            onUpdateUserContext({ goals: userInput.trim() });
            const nextAiMessage: Message = { sender: 'ai', text: `Perfect! I'll keep "${userInput.trim()}" in mind. How can I help you get started?` };
            setMessages(prev => [...prev, nextAiMessage]);
            setIsLoading(false);
            return;
        }

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
            const manifestString = JSON.stringify(placedProductsManifest, null, 2);
            const prompt = `
You are an expert interior design assistant providing coaching to a user named ${userContext.name || 'User'}.
The user's design goal is: "${userContext.goals || 'not specified'}".
The user's current room design is attached as an image.
The products currently placed in the scene are:
${manifestString}

The user's question is: "${userInput}"

Provide a helpful, encouraging, and concise response. Keep your suggestions aligned with the user's stated goals.
To suggest an action the user can take, use the format [ACTION: Your suggestion here]. For example: "A nice floor lamp would add warmth. [ACTION: Add a modern brass floor lamp]".
            `;

            const imagePart = {
                inlineData: {
                    mimeType: 'image/jpeg',
                    data: currentScene.url.split(',')[1],
                },
            };

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: { parts: [{ text: prompt }, imagePart] }
            });

            const aiMessage: Message = { sender: 'ai', text: response.text };
            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error("Chat API error:", error);
            const errorMessage: Message = { sender: 'ai', text: "Sorry, I'm having trouble connecting right now. Please try again later." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(prev => !prev)}
                className="fixed bottom-6 right-6 z-40 bg-[#003da5] text-white rounded-full p-4 shadow-lg hover:bg-opacity-90 transition-all"
                aria-label="Open Design Assistant Chat"
            >
                {isOpen ? <CloseIcon /> : <ChatIcon />}
            </button>
            
            {isOpen && (
                 <div
                    className="fixed bottom-24 right-6 rounded-xl shadow-2xl z-50 transition-all duration-300 ease-in-out w-[calc(100vw-3rem)] max-w-sm chat-popover animate-pop-in"
                    role="dialog"
                    aria-modal="true"
                 >
                    <div className="flex flex-col h-[60vh] max-h-[500px]">
                        <header className="flex-shrink-0 flex items-center justify-between p-4 border-b border-white/20">
                            <h2 className="text-lg font-bold text-[#003da5]">Design Assistant</h2>
                        </header>
                        <main className="flex-grow p-4 overflow-y-auto">
                            <div className="space-y-4">
                                {messages.map((msg, i) => (
                                    <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-xs px-4 py-2 rounded-xl ${msg.sender === 'user' ? 'bg-[#003da5] text-white' : 'bg-zinc-200 text-zinc-800'}`}>
                                            <div className="text-sm space-y-2">
                                            {parseMessage(msg.text).map((part, j) => 
                                                typeof part === 'string' 
                                                ? <p key={j} className="inline">{part}</p>
                                                : <button key={j} onClick={() => { onActionClick(part.prompt); setIsOpen(false); }} className="block w-full text-left my-2 px-3 py-2 bg-white/80 hover:bg-white text-[#003da5] font-semibold rounded-lg text-sm transition-colors">
                                                    ✨ {part.prompt}
                                                  </button>
                                            )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {isLoading && (
                                    <div className="flex justify-start">
                                        <div className="px-4 py-2 rounded-xl bg-zinc-200 text-zinc-800">
                                            <span className="animate-pulse">...</span>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>
                        </main>
                        <footer className="flex-shrink-0 p-4 border-t border-white/20">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={userInput}
                                    onChange={(e) => setUserInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                    placeholder="Ask a design question..."
                                    className="flex-grow p-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-[#003da5] text-sm"
                                    disabled={isLoading}
                                />
                                <button onClick={handleSendMessage} disabled={isLoading || !userInput.trim()} className="px-4 py-2 bg-[#003da5] text-white rounded-lg font-semibold text-sm hover:bg-opacity-90 transition-all disabled:bg-opacity-50">
                                    Send
                                </button>
                            </div>
                        </footer>
                    </div>
                </div>
            )}
           
        </>
    );
};

export default Chat;
