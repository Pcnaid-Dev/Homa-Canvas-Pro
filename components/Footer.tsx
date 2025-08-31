/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

const Footer: React.FC = () => {
    const policyLinks = ["Privacy", "Terms", "Accessibility", "AUP", "Refunds/Returns", "EULA", "Disclaimer", "DSAR", "Impressum"];
    const socialLinks = ["FB", "IG", "X", "YouTube", "LinkedIn", "Snapchat", "TikTok", "Pinterest", "Mastodon", "Threads", "Discord"];

    return (
        <footer className="flex-shrink-0 bg-white text-zinc-600 text-xs border-t border-zinc-200 p-4 z-20">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mb-3">
                    {policyLinks.map(link => (
                        <a key={link} href="#" className="hover:text-[#003da5] hover:underline">{link}</a>
                    ))}
                </div>
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mb-4">
                     {socialLinks.map(link => (
                        <a key={link} href="#" className="hover:text-[#003da5] font-semibold">{link}</a>
                    ))}
                </div>
                <div className="text-center text-zinc-500">
                    &copy; {new Date().getFullYear()} Home Canvas Pro. All rights reserved.
                </div>
            </div>
        </footer>
    );
};

export default Footer;
