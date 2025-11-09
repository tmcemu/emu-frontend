import {useState} from 'react';
import {rejectAnalysis} from '@/shared/api/analysis';
import {getApiErrorMessage} from '@/shared/api/base';
import type {RejectAnalysisRequest, RejectAnalysisResponse} from '@/entities/analysis/model/types';

export const useRejectAnalysis = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const reject = async (data: RejectAnalysisRequest): Promise<RejectAnalysisResponse> => {
        try {
            setIsSubmitting(true);
            setError(null);
            const response = await rejectAnalysis(data);
            return response;
        } catch (err) {
            const errorMessage = getApiErrorMessage(err);
            setError(errorMessage);
            throw err;
        } finally {
            setIsSubmitting(false);
        }
    };

    return {reject, isSubmitting, error};
};
