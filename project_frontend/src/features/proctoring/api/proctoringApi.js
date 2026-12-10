import api from '../../../services/api'

export const startProctoring = async (
  moduleSessionId,
) => {
  const response = await api.post(
    '/proctoring',
    {
      module_type: 'INTERVIEW',
      module_session_id:
        moduleSessionId,
    },
  )

  return response.data
}

export const recordViolation = async (
  proctoringId,
  violationType,
  severity,
  description = '',
  snapshotS3Key = null,
) => {
  const response = await api.post(
    `/proctoring/${proctoringId}/violations`,
    {
      violation_type:
        violationType,

      severity,

      description,

      snapshot_s3_key:
        snapshotS3Key,
    },
  )

  return response.data
}

export const getProctoring = async (
  proctoringId,
) => {
  const response = await api.get(
    `/proctoring/${proctoringId}`,
  )

  return response.data
}

export const getViolations = async (
  proctoringId,
) => {
  const response = await api.get(
    `/proctoring/${proctoringId}/violations`,
  )

  return response.data
}

export const getRiskAnalysis = async (
  proctoringId,
) => {
  const response = await api.get(
    `/proctoring/${proctoringId}/risk-analysis`,
  )

  return response.data
}

export const getInterviewRiskAnalysis =
  async (
    interviewId,
  ) => {
    const response = await api.get(
      `/proctoring/interview/${interviewId}/risk-analysis`,
    )

    return response.data
  }

export const finishProctoring =
  async (
    proctoringId,
  ) => {
    const response = await api.patch(
      `/proctoring/${proctoringId}/finish`,
    )

    return response.data
  }

  