import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { fetchUserProfile, type UserProfile } from '../api/game';
import { fetchMyFaction } from '../api/fractions';
import { tokenManager } from '../mock/tokens';

interface UserProfileContextType {
    profile: UserProfile | null;
    loading: boolean;
    error: string | null;
    refetch: () => void;
    updateBalance: (newBalance: number) => void;
    isUserInFaction: boolean;
    factionLoading: boolean;
    refetchFactionStatus: () => void;
}

const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);

export function UserProfileProvider({ children }: { children: ReactNode }) {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isUserInFaction, setIsUserInFaction] = useState(false);
    const [factionLoading, setFactionLoading] = useState(true);

    const loadProfile = () => {
        const controller = new AbortController();
        
        setLoading(true);
        setError(null);
        
        fetchUserProfile(controller.signal)
            .then((userProfile) => {
                setProfile(userProfile);
                setLoading(false);
            })
            .catch((err) => {
                if (err.name !== 'AbortError') {
                    console.error('Failed to fetch user profile:', err);
                    setError(err.message || 'Failed to load profile');
                    setLoading(false);
                }
            });
        
        return () => controller.abort();
    };

    // Загрузка статуса фракции
    const loadFactionStatus = () => {
        const controller = new AbortController();
        
        setFactionLoading(true);
        
        fetchMyFaction(controller.signal)
            .then(() => {
                if (!controller.signal.aborted) {
                    setIsUserInFaction(true);
                    setFactionLoading(false);
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setIsUserInFaction(false);
                    setFactionLoading(false);
                }
            });
        
        return () => controller.abort();
    };

    // Загрузка профиля и статуса фракции при монтировании
    useEffect(() => {
        loadProfile();
        return loadFactionStatus();
    }, []);

    // Слушаем изменения токена и перезагружаем профиль и статус фракции
    useEffect(() => {
        const unsubscribe = tokenManager.onTokenChange(() => {
            console.log('🔄 [UserProfileContext] Token changed, reloading profile and faction status...');
            loadProfile();
            loadFactionStatus();
        });
        
        return unsubscribe;
    }, []);

    const refetch = () => {
        loadProfile();
    };

    const updateBalance = (newBalance: number) => {
        setProfile(prev => prev ? { ...prev, gold_balance: newBalance } : null);
    };

    const refetchFactionStatus = () => {
        loadFactionStatus();
    };

    return (
        <UserProfileContext.Provider value={{ profile, loading, error, refetch, updateBalance, isUserInFaction, factionLoading, refetchFactionStatus }}>
            {children}
        </UserProfileContext.Provider>
    );
}

export function useUserProfile(): UserProfileContextType {
    const context = useContext(UserProfileContext);
    if (context === undefined) {
        throw new Error('useUserProfile must be used within a UserProfileProvider');
    }
    return context;
}
