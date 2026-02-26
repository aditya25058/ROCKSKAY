import React, { useState, useEffect, useMemo } from 'react';

export type BrandIconCategory = 'work' | 'education' | 'project' | 'publication' | 'company' | 'generic';

interface BrandIconProps {
    src?: string | null;
    fallbackName: string;
    size?: number;
    category?: BrandIconCategory;
    className?: string;
}

export const BrandIcon: React.FC<BrandIconProps> = ({
    src,
    fallbackName,
    size = 40,
    category = 'company',
    className = ""
}) => {
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(true);

    // Reset state when src changes
    useEffect(() => {
        setError(false);
        setLoading(true);
    }, [src]);

    const fallbackSrc = useMemo(() => {
        const cat = category.toLowerCase();
        if (['work', 'education', 'project', 'publication'].includes(cat)) {
            return `/assets/minimalist/${cat}.png`;
        }
        // Restore Google Favicon intelligence for companies - it's "beautiful" and colorful
        return `https://www.google.com/s2/favicons?domain=${fallbackName.toLowerCase().replace(/\s+/g, '')}.com&sz=128`;
    }, [category, fallbackName]);

    const iconSize = `${size}px`;

    return (
        <div
            className={`relative flex items-center justify-center shrink-0 rounded-xl overflow-hidden bg-white shadow-sm border border-slate-100 ${className}`}
            style={{ width: iconSize, height: iconSize }}
        >
            {src && !error ? (
                <img
                    src={src}
                    alt={fallbackName}
                    className="w-full h-full object-contain p-1"
                    onError={() => setError(true)}
                    onLoad={() => setLoading(false)}
                />
            ) : (
                <img
                    src={fallbackSrc}
                    alt={fallbackName}
                    className="w-full h-full object-contain p-1 opacity-90"
                    onError={(e) => {
                        // Last resort: if Google Favicon fails, use minimalist generic
                        (e.target as HTMLImageElement).src = '/assets/minimalist/generic.png';
                    }}
                />
            )}

            {loading && src && !error && (
                <div className="absolute inset-0 bg-slate-50 animate-pulse" />
            )}
        </div>
    );
};
