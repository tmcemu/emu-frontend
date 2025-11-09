import {useState} from 'react';
import {completeAnalysis} from '@/shared/api/analysis';
import {getApiErrorMessage} from '@/shared/api/base';
import type {CompleteAnalysisRequest, CompleteAnalysisResponse} from '@/entities/analysis/model/types';

export const useCompleteAnalysis = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const complete = async (data: CompleteAnalysisRequest): Promise<CompleteAnalysisResponse> => {
        try {
            setIsSubmitting(true);
            setError(null);
            const response = await completeAnalysis(data);
            return response;
        } catch (err) {
            const errorMessage = getApiErrorMessage(err);
            setError(errorMessage);
            throw err;
        } finally {
            setIsSubmitting(false);
        }
    };

    return {complete, isSubmitting, error};
};
