import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import {
  initiateRecording,
  generatePresignedUpload,
  uploadChunkToS3,
  uploadChunkMetadata,
  completeRecording,
  getRecordingStatus,
  getRecordingPlayUrl,
} from "../services/videoService";

const CHUNK_DURATION = 5000;

const VideoRecorder = forwardRef(function VideoRecorder(
  { interviewId, onMediaReady },
  ref,
) {
  const videoRef = useRef(null);

  const mediaRecorderRef = useRef(null);

  const streamRef = useRef(null);

  const onMediaReadyRef = useRef(onMediaReady);

  const chunksRef = useRef([]);

  const recordingIdRef = useRef(null);

  const chunkNumberRef = useRef(0);

  const uploadPromisesRef = useRef([]);

  const [isRecording, setIsRecording] = useState(false);

  const [isUploading, setIsUploading] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);

  const [recordedUrl, setRecordedUrl] = useState(null);

  const [finalVideoUrl, setFinalVideoUrl] = useState(null);

  const [error, setError] = useState("");

  useEffect(() => {
    onMediaReadyRef.current = onMediaReady;
  }, [onMediaReady]);

  useEffect(() => {
    let mounted = true;

    const setupCamera = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("Camera access is not supported by this browser.");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        if (!mounted) {
          stream.getTracks().forEach((track) => {
            track.stop();
          });

          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;

          try {
            await videoRef.current.play();
          } catch (err) {
            console.warn("Video preview autoplay failed:", err);
          }
        }

        onMediaReadyRef.current?.({
          stream,
          videoElement: videoRef.current,
        });

        console.log("Camera and microphone ready");
      } catch (err) {
        console.error("Camera setup failed:", err);

        if (mounted) {
          setError(
            err.message || "Camera and microphone permission is required.",
          );
        }
      }
    };

    setupCamera();

    return () => {
      mounted = false;

      const recorder = mediaRecorderRef.current;

      if (recorder && recorder.state !== "inactive") {
        try {
          recorder.stop();
        } catch (err) {
          console.warn("Failed to stop recorder:", err);
        }
      }

      streamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });

      streamRef.current = null;

      mediaRecorderRef.current = null;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);
      }
    };
  }, [recordedUrl]);

  const waitForRecordingCompletion = useCallback(async (recordingId) => {
    const maxAttempts = 30;

    const pollingInterval = 1000;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      console.log(`Checking recording status... ${attempt}/${maxAttempts}`);

      const recordingStatus = await getRecordingStatus(recordingId);

      console.log("Recording status:", recordingStatus);

      if (
        recordingStatus.upload_status === "COMPLETED" &&
        recordingStatus.merge_status === "COMPLETED"
      ) {
        return;
      }

      if (recordingStatus.merge_status === "FAILED") {
        throw new Error("Video merge failed.");
      }

      await new Promise((resolve) => {
        setTimeout(resolve, pollingInterval);
      });
    }

    throw new Error("Video processing timed out.");
  }, []);

  const waitForCamera = useCallback(async () => {
    for (let attempt = 0; attempt < 100; attempt += 1) {
      const stream = streamRef.current;

      if (stream && stream.active) {
        const videoTracks = stream.getVideoTracks();

        const audioTracks = stream.getAudioTracks();

        const hasActiveVideo = videoTracks.some(
          (track) => track.readyState === "live",
        );

        const hasActiveAudio = audioTracks.some(
          (track) => track.readyState === "live",
        );

        if (hasActiveVideo && hasActiveAudio) {
          return stream;
        }
      }

      await new Promise((resolve) => {
        setTimeout(resolve, 100);
      });
    }

    throw new Error("Camera and microphone are not available.");
  }, []);

  const getSupportedMimeType = useCallback(() => {
    const mimeTypes = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm;codecs=vp8",
      "video/webm",
    ];

    for (let index = 0; index < mimeTypes.length; index += 1) {
      const mimeType = mimeTypes[index];

      if (MediaRecorder.isTypeSupported(mimeType)) {
        return mimeType;
      }
    }

    return "";
  }, []);

  const startRecording = useCallback(async () => {
    if (isRecording || isUploading || isProcessing) {
      return false;
    }

    if (!interviewId) {
      const message = "Interview ID is required.";

      setError(message);

      throw new Error(message);
    }

    if (typeof MediaRecorder === "undefined") {
      const message = "Video recording is not supported by this browser.";

      setError(message);

      throw new Error(message);
    }

    try {
      setError("");

      console.log("Waiting for camera stream...");

      const stream = await waitForCamera();

      console.log("Camera stream ready");

      console.log("Video tracks:", stream.getVideoTracks());

      console.log("Audio tracks:", stream.getAudioTracks());

      setIsUploading(true);

      setFinalVideoUrl(null);

      console.log("Creating backend recording...");

      const recording = await initiateRecording(interviewId);

      console.log("Backend recording created:", recording);

      if (!recording || !recording.recording_id) {
        throw new Error("Backend did not return a recording ID.");
      }

      recordingIdRef.current = recording.recording_id;

      chunkNumberRef.current = 0;

      chunksRef.current = [];

      uploadPromisesRef.current = [];

      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);

        setRecordedUrl(null);
      }

      const mimeType = getSupportedMimeType();

      console.log("Selected MIME type:", mimeType || "browser default");

      let mediaRecorder;

      try {
        if (mimeType) {
          mediaRecorder = new MediaRecorder(stream, {
            mimeType,
          });
        } else {
          mediaRecorder = new MediaRecorder(stream);
        }
      } catch (err) {
        console.error("MediaRecorder initialization failed:", err);

        throw new Error(`Unable to initialize video recorder: ${err.message}`);
      }

      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.onstart = () => {
        console.log("MediaRecorder started");
      };

      mediaRecorder.onerror = (event) => {
        console.error("MediaRecorder error:", event);

        const message =
          event.error?.message || "Video recorder encountered an error.";

        setError(message);
      };

      mediaRecorder.ondataavailable = (event) => {
        if (!event.data || event.data.size === 0) {
          return;
        }

        const chunkNumber = chunkNumberRef.current;

        chunkNumberRef.current += 1;

        const recordingId = recordingIdRef.current;

        chunksRef.current.push(event.data);

        const rawContentType =
          event.data.type || mediaRecorder.mimeType || "video/webm";

        const contentType = rawContentType.split(";")[0];

        console.log(`Chunk ${chunkNumber} received:`, event.data.size, "bytes");

        const uploadPromise = (async () => {
          const presigned = await generatePresignedUpload(
            recordingId,
            chunkNumber,
            contentType,
          );

          await uploadChunkToS3(presigned.upload_url, event.data);

          await uploadChunkMetadata(recordingId, chunkNumber, {
            chunk_s3_key: presigned.chunk_s3_key,
            duration_seconds: CHUNK_DURATION / 1000,
            file_size_bytes: event.data.size,
          });

          console.log(`Chunk ${chunkNumber} uploaded successfully`);
        })();

        uploadPromisesRef.current.push(uploadPromise);
      };

      mediaRecorder.onstop = async () => {
        console.log("Recording stopped");

        setIsRecording(false);

        const blob = new Blob(chunksRef.current, {
          type: mediaRecorder.mimeType || "video/webm",
        });

        if (chunksRef.current.length > 0) {
          const localUrl = URL.createObjectURL(blob);

          setRecordedUrl(localUrl);
        }

        try {
          console.log("Waiting for all chunk uploads...");

          await Promise.all(uploadPromisesRef.current);

          const totalChunks = chunkNumberRef.current;

          if (totalChunks === 0) {
            throw new Error("No video chunks were recorded.");
          }

          console.log("Completing recording:", recordingIdRef.current);

          await completeRecording(recordingIdRef.current, totalChunks);

          setIsUploading(false);

          setIsProcessing(true);

          await waitForRecordingCompletion(recordingIdRef.current);

          const playback = await getRecordingPlayUrl(recordingIdRef.current);

          setFinalVideoUrl(playback.video_url);

          console.log("Recording pipeline completed successfully");
        } catch (err) {
          console.error("Recording processing failed:", err);

          setError(err.message || "Failed to process recording.");
        } finally {
          setIsUploading(false);

          setIsProcessing(false);

          mediaRecorderRef.current = null;
        }
      };

      try {
        mediaRecorder.start(CHUNK_DURATION);
      } catch (err) {
        console.error("MediaRecorder start failed:", err);

        throw new Error(`Unable to start video recording: ${err.message}`);
      }

      setIsUploading(false);

      setIsRecording(true);

      console.log("Recording started successfully");

      console.log("Actual MIME type:", mediaRecorder.mimeType);

      return true;
    } catch (err) {
      console.error("Failed to start recording:", err);

      setError(err.message || "Failed to start recording.");

      setIsUploading(false);

      setIsProcessing(false);

      throw err;
    }
  }, [
    interviewId,
    isRecording,
    isUploading,
    isProcessing,
    recordedUrl,
    waitForCamera,
    getSupportedMimeType,
    waitForRecordingCompletion,
  ]);

  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;

    if (!recorder) {
      console.warn("No active recorder found.");

      return false;
    }

    if (recorder.state === "recording") {
      console.log("Stopping MediaRecorder...");

      recorder.stop();

      return true;
    }

    return false;
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      startRecording,
      stopRecording,
      getVideoElement: () => videoRef.current,
      getMediaStream: () => streamRef.current,
      isRecording: () => mediaRecorderRef.current?.state === "recording",
    }),
    [startRecording, stopRecording],
  );

  return (
    <div>
      <h2>Video Recording</h2>

      {error && <p>{error}</p>}

      {!recordedUrl && (
        <video ref={videoRef} autoPlay muted playsInline width="640" />
      )}

      {recordedUrl && (
        <div>
          <h3>Recording Preview</h3>

          <video src={recordedUrl} controls width="640" />

          <br />

          <button
            onClick={startRecording}
            disabled={isRecording || isUploading || isProcessing}
          >
            Record Again
          </button>
        </div>
      )}

      {isRecording && <p>Recording...</p>}

      {isUploading && <p>Uploading recording...</p>}

      {isProcessing && <p>Processing recording. Please wait...</p>}

      {finalVideoUrl && (
        <div>
          <h3>Final Uploaded Recording</h3>

          <video src={finalVideoUrl} controls width="640" />
        </div>
      )}
    </div>
  );
});

export default VideoRecorder;
