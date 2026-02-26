import React from 'react';
import { motion } from 'framer-motion';
import { BrandIcon } from './BrandIcon';

interface ProfileCoverProps {
    bannerUrl: string | null;
    profilePic: string | null;
    name: string;
    isCompany?: boolean;
}

export const ProfileCover: React.FC<ProfileCoverProps> = ({ bannerUrl, profilePic, name, isCompany }) => {
    const defaultBanner = "https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=2000";
    const defaultProfile = isCompany
        ? "https://www.svgrepo.com/show/443026/company.svg"
        : "https://www.svgrepo.com/show/382109/male-avatar.svg";

    return (
        <div className="relative mb-20 md:mb-24">
            {/* Banner */}
            <div className="h-40 md:h-52 overflow-hidden relative group">
                <img
                    src={bannerUrl || defaultBanner}
                    alt="Banner"
                    className="w-full h-full object-cover transition-transform duration-700"
                />
            </div>

            {/* Profile Pic Offset */}
            <div className="absolute -bottom-16 md:bottom-[-80px] left-8 md:left-12 flex items-end">
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className={`relative z-10 ${isCompany ? 'w-24 h-24 md:w-32 md:h-32 shadow-xl' : 'w-32 h-32 md:w-40 md:h-40 rounded-full'} bg-transparent p-0 overflow-visible ring-[6px] ring-white`}
                >
                    <BrandIcon
                        src={profilePic}
                        fallbackName={name}
                        size={isCompany ? 128 : 160}
                        category={isCompany ? 'company' : 'generic'}
                        className={isCompany ? 'rounded-xl' : 'rounded-full'}
                    />
                </motion.div>
            </div>
        </div>
    );
};
