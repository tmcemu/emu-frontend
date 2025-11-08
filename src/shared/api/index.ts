/**
 * Shared API Module
 * Public API for all API clients
 */

// Base axios instance and utilities
export { axiosInstance, getApiErrorMessage } from './base';
export type { ApiErrorResponse } from './base';

// Account API
export {
  loginAccount,
  changePassword,
} from './account';

// Authorization API
export {
  createAuthorization,
  checkAuthorization,
  refreshToken,
  isAuthenticated,
} from './authorization';

// Analysis API
export {
  createAnalysis,
  takeAnalysis,
  rejectAnalysis,
  completeAnalysis,
  getAllAnalyses,
  getNurseAnalyses,
} from './analysis';
