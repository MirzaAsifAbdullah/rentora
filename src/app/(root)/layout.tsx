import Navbar from '@/components/allComponents/Navbar';
import React from 'react';

// Public site shell: the Navbar is shared by every page in this route group.
const HomePagelayout = ({ children }: LayoutProps<"/">) => {
    return (
        <div>
            <Navbar />
            {children}
        </div>
    );
};

export default HomePagelayout;