import {useState, useRef} from 'react';
import {ANALYSIS_TYPES} from '@/entities/analysis/model/constants';

interface DraftAnalysis {
    analysisType: string;
    studyFile: File | null;
    diaryFile: File | null;
}

export const useDraftAnalysis = () => {
    const [draft, setDraft] = useState<DraftAnalysis | null>(null);
    const studyFileInputRef = useRef<HTMLInputElement>(null);
    const diaryFileInputRef = useRef<HTMLInputElement>(null);

    const createDraft = () => {
        setDraft({
            analysisType: ANALYSIS_TYPES[0],
            studyFile: null,
            diaryFile: null,
        });
    };

    const cancelDraft = () => {
        setDraft(null);
        if (studyFileInputRef.current) studyFileInputRef.current.value = '';
        if (diaryFileInputRef.current) diaryFileInputRef.current.value = '';
    };

    const updateDraft = (updates: Partial<DraftAnalysis>) => {
        if (draft) {
            setDraft({...draft, ...updates});
        }
    };

    const setStudyFile = (file: File) => updateDraft({studyFile: file});
    const setDiaryFile = (file: File) => updateDraft({diaryFile: file});
    const setAnalysisType = (type: string) => updateDraft({analysisType: type});

    return {
        draft,
        studyFileInputRef,
        diaryFileInputRef,
        createDraft,
        cancelDraft,
        setStudyFile,
        setDiaryFile,
        setAnalysisType,
    };
};
