import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { fetchMyFaction, type FactionSummary } from '../api/fractions';
import { tokenManager } from '../mock/tokens';

interface MyFactionContextType {
    faction: FactionSummary | null;
    loading: boolean;
    refetch: () => Promise<void>;
}

const MyFactionContext = createContext<MyFactionContextType | undefined>(undefined);

export function MyFactionProvider({ children }: { children: ReactNode }) {
    const [faction, setFaction] = useState<FactionSummary | null>(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async (signal?: AbortSignal) => {
        setLoading(true);
        try {
            const data = await fetchMyFaction(signal);
            if (!signal?.aborted) setFaction(data);
        } catch (err: any) {
            if (err?.name !== 'AbortError') {
                setFaction(null);
            }
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal);
        return () => controller.abort();
    }, [load]);

    // Перезагружаем при смене токена (смена аккаунта)
    useEffect(() => {
        return tokenManager.onTokenChange(() => {
            load();
        });
    }, [load]);

    const refetch = useCallback(async () => {
        await load();
    }, [load]);

    return (
        <MyFactionContext.Provider value={{ faction, loading, refetch }}>
            {children}
        </MyFactionContext.Provider>
    );
}

export function useMyFaction(): MyFactionContextType {
    const context = useContext(MyFactionContext);
    if (context === undefined) {
        throw new Error('useMyFaction must be used within a MyFactionProvider');
    }
    return context;
}
