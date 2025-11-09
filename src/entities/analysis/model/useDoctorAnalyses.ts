import {useState, useEffect} from 'react';
import {getAllAnalyses} from '@/shared/api/analysis';
import {getApiErrorMessage} from '@/shared/api/base';
import type {Analysis} from './types';

export const useDoctorAnalyses = () => {
    const [analyses, setAnalyses] = useState<Analysis[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadAnalyses = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await getAllAnalyses();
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
