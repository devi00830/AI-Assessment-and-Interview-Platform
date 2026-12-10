import api from "../../../services/api";

export const createInterview = async (data) => {
  const response = await api.post("/interviews", data);

  return response.data;
};

export const getNextQuestion = async (interviewId) => {
  const response = await api.post(
    `/interviews/${interviewId}/questions/next`
  );

  return response.data;
};

export const saveResponse = async (
  interviewId,
  questionId,
  answerText
) => {
  const response = await api.post(
    `/interviews/${interviewId}/responses`,
    {
      question_id: questionId,
      answer_text: answerText,
    }
  );

  return response.data;
};

export const finishInterview = async (interviewId) => {
  const response = await api.patch(
    `/interviews/${interviewId}/finish`
  );

  return response.data;
};

export const getInterviewDetails = async (interviewId) => {
  const response = await api.get(
    `/interviews/${interviewId}`
  );

  return response.data;
};

export const getCandidateInterviews = async () => {
  const response = await api.get(
    "/interviews/candidates/me/interviews"
  );

  return response.data;
};

export const getInterviewRecording = async (interviewId) => {
  const response = await api.get(
    `/recordings/interview/${interviewId}`
  );

  return response.data;
};

// export const getInterviewDetails = async (interviewId) => {
//   const response = await api.get(`/interviews/${interviewId}`);

//   return response.data;
// };