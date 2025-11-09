import {useState} from 'react';
import {createAnalysis} from '@/shared/api/analysis';
import {getApiErrorMessage} from '@/shared/api/base';

interface CreateAnalysisRequest {
    analysis_type: string;
    study_file: File;
    activity_diary_image: File;
}

export const useCreateAnalysis = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const create = async (data: CreateAnalysisRequest) => {
        try {
            setIsSubmitting(true);
            setError(null);
            const response = await createAnalysis(data);
            return response;
        } catch (err) {
            const errorMessage = getApiErrorMessage(err);
            setError(errorMessage);
            throw err;
        } finally {
            setIsSubmitting(false);
        }
    };

    return {create, isSubmitting, error};
};
