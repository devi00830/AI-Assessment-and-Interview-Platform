import api from '../../../services/api'

import {
  getInterviewRiskAnalysis as fetchInterviewRiskAnalysis,
  getViolations as fetchViolations,
} from '../../proctoring/api/proctoringApi'


export const analyzeInterview = async (
  interviewId,
) => {
  const response = await api.post(
    `/interviews/${interviewId}/analyze`,
  )

  return response.data
}


export const getInterviewReport = async (
  interviewId,
) => {
  const response = await api.get(
    `/interviews/${interviewId}/report`,
  )

  return response.data
}


export const getInterviewHistory =
  async () => {
    const response = await api.get(
      '/interviews/analytics/history',
    )

    return response.data
  }


export const getInterviewRiskAnalysis =
  async (
    interviewId,
  ) => {
    return await fetchInterviewRiskAnalysis(
      interviewId,
    )
  }


export const getProctoringViolations =
  async (
    proctoringId,
  ) => {
    return await fetchViolations(
      proctoringId,
    )
  }