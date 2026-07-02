import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { getApiUrl } from '@/utils/api';
import { useAuth } from './AuthContext';
import { useSocket } from './SocketContext';
import { toast } from 'sonner';

interface WalletContextType {
    balance: number;
    isLoading: boolean;
    isLowBalance: boolean; // true when balance can't sustain much more session time
    refreshBalance: () => Promise<void>;
    rechargeWallet: (amount: number) => Promise<{ success: boolean; message?: string }>;
    hasSufficientBalance: (requiredAmount: number) => boolean;
}

const LOW_BALANCE_THRESHOLD = 50; // ₹ - below this we treat wallet as "low" for timer colors

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
    const { isUserAuthenticated } = useAuth();
    const { socket } = useSocket();
    const [balance, setBalance] = useState<number>(0);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const refreshBalance = useCallback(async () => {
        const token = localStorage.getItem('userToken');
        if (!token) {
            setBalance(0);
            setIsLoading(false);
            return;
        }
        try {
            const res = await fetch(getApiUrl('/api/wallet/balance'), {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (data.success) {
                setBalance(Number(data.balance) || 0);
            }
        } catch (err) {
            console.error('[WalletContext] Failed to fetch balance:', err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Initial load + reload whenever auth state flips
    useEffect(() => {
        if (isUserAuthenticated) {
            refreshBalance();
        } else {
            setBalance(0);
            setIsLoading(false);
        }
    }, [isUserAuthenticated, refreshBalance]);

    // Live sync: backend pushes balance updates (e.g. while a paid chat/call is running)
    useEffect(() => {
        if (!socket) return;

        const handleUpdate = (payload: { balance: number }) => {
            if (typeof payload?.balance === 'number') {
                setBalance(payload.balance);
            }
        };

        const handleLow = (payload: { balance: number }) => {
            if (typeof payload?.balance === 'number') {
                setBalance(payload.balance);
            }
            toast.warning('Your wallet balance is running low. Please recharge to continue.');
        };

        socket.on('wallet:update', handleUpdate);
        socket.on('wallet:low', handleLow);

        return () => {
            socket.off('wallet:update', handleUpdate);
            socket.off('wallet:low', handleLow);
        };
    }, [socket]);

    const rechargeWallet = async (amount: number): Promise<{ success: boolean; message?: string }> => {
        const token = localStorage.getItem('userToken');
        if (!token) return { success: false, message: 'Please login first.' };

        try {
            const res = await fetch(getApiUrl('/api/wallet/recharge'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ amount }),
            });
            const data = await res.json();
            if (data.success) {
                if (typeof data.balance === 'number') setBalance(data.balance);
                else await refreshBalance();
                toast.success(`₹${amount} added to your wallet.`);
                return { success: true };
            }
            return { success: false, message: data.message || 'Recharge failed.' };
        } catch (err) {
            console.error('[WalletContext] Recharge error:', err);
            return { success: false, message: 'Network error occurred.' };
        }
    };

    const hasSufficientBalance = (requiredAmount: number) => balance >= requiredAmount;

    return (
        <WalletContext.Provider
            value={{
                balance,
                isLoading,
                isLowBalance: balance > 0 && balance <= LOW_BALANCE_THRESHOLD,
                refreshBalance,
                rechargeWallet,
                hasSufficientBalance,
            }}
        >
            {children}
        </WalletContext.Provider>
    );
};

export const useWallet = () => {
    const context = useContext(WalletContext);
    if (context === undefined) {
        throw new Error('useWallet must be used within a WalletProvider');
    }
    return context;
};
