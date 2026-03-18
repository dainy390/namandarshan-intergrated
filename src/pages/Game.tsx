import React from 'react';
import Layout from '@/components/layout/Layout';

const Game = () => {
    return (
        <Layout>
            <div className="w-full h-[calc(100vh-80px)] overflow-hidden bg-black flex flex-col items-center justify-center relative">
                <iframe
                    src="https://naman-kheel.vercel.app/"
                    className="w-full h-full border-0 absolute inset-0"
                    title="Naman Khel"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                />
            </div>
        </Layout>
    );
};

export default Game;
