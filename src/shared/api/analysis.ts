import type {
    CreateAnalysisRequest,
    CreateAnalysisResponse,
    TakeAnalysisRequest,
    TakeAnalysisResponse,
    RejectAnalysisRequest,
    RejectAnalysisResponse,
    CompleteAnalysisRequest,
    CompleteAnalysisResponse,
    GetAllAnalysesResponse,
    GetNurseAnalysesResponse,
} from '@/entities/analysis/model/types';

import {ANALYSIS_ENDPOINTS} from '@/shared/config/api.config';
import {axiosInstance} from './base';

// Helper function to extract filename from Content-Disposition header
const extractFilename = (contentDisposition: string | undefined, fallback: string): string => {
    if (!contentDisposition) return fallback;

    const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
    if (filenameMatch && filenameMatch[1]) {
        let filename = filenameMatch[1].replace(/['"]/g, '');
        // Decode UTF-8 filename if it's encoded
        if (filename.includes('UTF-8')) {
            const utf8Match = filename.match(/UTF-8''(.+)/);
            if (utf8Match) {
                filename = decodeURIComponent(utf8Match[1]);
            }
        }
        return filename;
    }

    return fallback;
};


export const createAnalysis = async (
    data: CreateAnalysisRequest
): Promise<CreateAnalysisResponse> => {
    const formData = new FormData();
    formData.append('analysis_type', data.analysis_type);
    formData.append('study_file', data.study_file);

    if (data.activity_diary_image) {
        formData.append('activity_diary_image', data.activity_diary_image);
    }

    const response = await axiosInstance.post<CreateAnalysisResponse>(
        ANALYSIS_ENDPOINTS.CREATE,
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        }
    );
    return response.data;
};


export const takeAnalysis = async (
    data: TakeAnalysisRequest
): Promise<TakeAnalysisResponse> => {
    const response = await axiosInstance.post<TakeAnalysisResponse>(
        ANALYSIS_ENDPOINTS.TAKE,
        data
    );
    return response.data;
};


export const rejectAnalysis = async (
    data: RejectAnalysisRequest
): Promise<RejectAnalysisResponse> => {
    const response = await axiosInstance.post<RejectAnalysisResponse>(
        ANALYSIS_ENDPOINTS.REJECT,
        data
    );
    return response.data;
};


export const completeAnalysis = async (
    data: CompleteAnalysisRequest
): Promise<CompleteAnalysisResponse> => {
    const formData = new FormData();
    formData.append('analysis_id', data.analysis_id.toString());
    formData.append('conclusion_file', data.conclusion_file);

    const response = await axiosInstance.post<CompleteAnalysisResponse>(
        ANALYSIS_ENDPOINTS.COMPLETE,
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        }
    );
    return response.data;
};

export const getAllAnalyses = async (): Promise<GetAllAnalysesResponse> => {
    const response = await axiosInstance.get<GetAllAnalysesResponse>(
        ANALYSIS_ENDPOINTS.GET_ALL
    );
    return response.data;
};


export const getNurseAnalyses = async (): Promise<GetNurseAnalysesResponse> => {
    const response = await axiosInstance.get<GetNurseAnalysesResponse>(
        ANALYSIS_ENDPOINTS.GET_BY_NURSE
    );
    return response.data;
};

export const downloadStudyFile = async (aid: number): Promise<{blob: Blob; filename: string}> => {
    const response = await axiosInstance.get(
        `${ANALYSIS_ENDPOINTS.DOWNLOAD_STUDY}/${aid}`,
        {
            responseType: 'blob',
        }
    );

    const filename = extractFilename(response.headers['content-disposition'], `study_${aid}.pdf`);

    return {blob: response.data, filename};
};

export const downloadActivityDiary = async (aid: number): Promise<{blob: Blob; filename: string}> => {
    const response = await axiosInstance.get(
        `${ANALYSIS_ENDPOINTS.DOWNLOAD_ACTIVITY_DIARY}/${aid}`,
        {
            responseType: 'blob',
        }
    );

    const filename = extractFilename(response.headers['content-disposition'], `diary_${aid}.jpg`);

    return {blob: response.data, filename};
};

export const downloadConclusionFile = async (aid: number): Promise<{blob: Blob; filename: string}> => {
    const response = await axiosInstance.get(
        `${ANALYSIS_ENDPOINTS.DOWNLOAD_CONCLUSION}/${aid}`,
        {
            responseType: 'blob',
        }
    );

    const filename = extractFilename(response.headers['content-disposition'], `conclusion_${aid}.pdf`);

    return {blob: response.data, filename};
};
