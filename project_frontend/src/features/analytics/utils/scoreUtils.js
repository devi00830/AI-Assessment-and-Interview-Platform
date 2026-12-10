export const getScoreLevel = (score) => {
  if (score >= 90) {
    return {
      label: 'Excellent',
      description: 'Outstanding performance',
    }
  }

  if (score >= 80) {
    return {
      label: 'Very Good',
      description: 'Strong performance',
    }
  }

  if (score >= 70) {
    return {
      label: 'Good',
      description: 'Good performance with some areas to improve',
    }
  }

  if (score >= 60) {
    return {
      label: 'Needs Improvement',
      description: 'Several areas require improvement',
    }
  }

  return {
    label: 'Poor',
    description: 'Significant improvement is required',
  }
}