import {useState, useEffect} from 'react';
import {getNurseAnalyses} from '@/shared/api/analysis';
import {getApiErrorMessage} from '@/shared/api/base';
import type {Analysis} from './types';

export const useAnalyses = () => {
    const [analyses, setAnalyses] = useState<Analysis[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadAnalyses = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await getNurseAnalyses();
            setAnalyses(response.analyses);
        } catch (err) {
            const errorMessage = getApiErrorMessage(err);
            setError(errorMessage);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadAnalyses();
    }, []);

    return {analyses, isLoading, error, reload: loadAnalyses};
};
