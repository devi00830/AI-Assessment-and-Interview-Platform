import api from "../../../services/api";

// --------------------------------------------------
// Initiate Recording
// --------------------------------------------------

export const initiateRecording = async (interviewId) => {
  const response = await api.post(`/recordings/initiate/${interviewId}`);

  return response.data;
};

// --------------------------------------------------
// Generate Presigned S3 Upload URL
// --------------------------------------------------

export const generatePresignedUpload = async (
  recordingId,
  chunkNumber,
  contentType,
) => {
  const response = await api.post(
    `/recordings/${recordingId}/presigned-upload`,
    {
      chunk_number: chunkNumber,
      content_type: contentType,
    },
  );

  return response.data;
};

// --------------------------------------------------
// Upload Chunk Directly to S3
// --------------------------------------------------

export const uploadChunkToS3 = async (uploadUrl, chunk) => {
  const response = await fetch(uploadUrl, {
    method: "PUT",
    body: chunk,
    headers: {
      // Must match the content type used when
      // generating the presigned URL.
      "Content-Type": "video/webm",
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();

    console.error("S3 upload error:", {
      status: response.status,
      body: errorBody,
    });

    throw new Error(`Chunk upload failed: ${response.status}`);
  }

  return true;
};

// --------------------------------------------------
// Upload Chunk Metadata
// --------------------------------------------------

export const uploadChunkMetadata = async (recordingId, chunkNumber, data) => {
  const response = await api.post(
    `/recordings/${recordingId}/chunks/${chunkNumber}`,
    data,
  );

  return response.data;
};

// --------------------------------------------------
// Complete Recording
// --------------------------------------------------

export const completeRecording = async (recordingId, totalChunks) => {
  const response = await api.patch(`/recordings/${recordingId}/complete`, {
    total_chunks: totalChunks,
  });

  return response.data;
};

// --------------------------------------------------
// Get Recording Status
// --------------------------------------------------

export const getRecordingStatus = async (recordingId) => {
  const response = await api.get(`/recordings/${recordingId}/status`);
  return response.data;
};

// --------------------------------------------------
// Get Recording Playback URL
// --------------------------------------------------

export const getRecordingPlayUrl = async (recordingId) => {
  const response = await api.get(`/recordings/${recordingId}/play`);

  return response.data;
};
