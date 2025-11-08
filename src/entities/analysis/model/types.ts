/**
 * Analysis Types
 */

export type AnalysisStatus = 'pending' | 'in_progress' | 'completed' | 'rejected';

export interface Analysis {
  id: number;
  nurse_id: number;
  doctor_id: number;
  analysis_type: string;
  study_file_fid: string;
  activity_diary_image_fid: string;
  status: AnalysisStatus;
  conclusion_file_fid: string;
  rejection_comment: string;
  patient_full_name: string;
  started_at: string | null; // ISO datetime
  finished_at: string | null; // ISO datetime
  created_at: string; // ISO datetime
  updated_at: string; // ISO datetime
}

/**
 * Request/Response types for Analysis API
 */

export interface CreateAnalysisRequest {
  patient_full_name: string;
  analysis_type: string;
  study_file: File;
  activity_diary_image?: File | null;
}

export interface CreateAnalysisResponse {
  analysis_id: number;
}

export interface TakeAnalysisRequest {
  analysis_id: number;
}

export type TakeAnalysisResponse = Analysis;

export interface RejectAnalysisRequest {
  analysis_id: number;
  rejection_comment: string;
}

export interface RejectAnalysisResponse {
  message: string;
}

export interface CompleteAnalysisRequest {
  analysis_id: number;
  conclusion_file: File;
}

export interface CompleteAnalysisResponse {
  message: string;
}

export interface GetAllAnalysesResponse {
  analyses: Analysis[];
}

export interface GetNurseAnalysesResponse {
  analyses: Analysis[];
}
