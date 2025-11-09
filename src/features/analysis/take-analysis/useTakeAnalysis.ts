import {useState} from 'react';
import {takeAnalysis} from '@/shared/api/analysis';
import {getApiErrorMessage} from '@/shared/api/base';
import type {TakeAnalysisRequest, TakeAnalysisResponse} from '@/entities/analysis/model/types';

export const useTakeAnalysis = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const take = async (data: TakeAnalysisRequest): Promise<TakeAnalysisResponse> => {
        try {
            setIsSubmitting(true);
            setError(null);
            const response = await takeAnalysis(data);
            return response;
        } catch (err) {
            const errorMessage = getApiErrorMessage(err);
            setError(errorMessage);
            throw err;
        } finally {
            setIsSubmitting(false);
        }
    };

    return {take, isSubmitting, error};
};
