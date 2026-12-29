
"use client";

import { useEffect, useRef, useContext, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import SocketContext from "@/app/context/socketContext";
import Image from "next/image";
import { useDispatch } from "react-redux";
import { removeActiveRequest } from "@/app/redux/reducer/chat/sendRequestSlice";
import { useMutation, useApolloClient } from "@apollo/client/react";
import { gql } from "@apollo/client";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const TURN_HOST = process.env.NEXT_PUBLIC_TURN_HOST;
const TURN_PORT = process.env.NEXT_PUBLIC_TURN_PORT || "3478";

const ICE_SERVERS = [
  {
    urls: `stun:${TURN_HOST}:${TURN_PORT}`,
  },
  {
    urls: `turn:${TURN_HOST}:${TURN_PORT}?transport=udp`,
    username: process.env.NEXT_PUBLIC_TURN_USERNAME,
    credential: process.env.NEXT_PUBLIC_TURN_CREDENTIAL,
  },
  // {
  //   urls: `turn:${TURN_HOST}:${TURN_PORT}?transport=tcp`,
  //   username: process.env.NEXT_PUBLIC_TURN_USERNAME,
  //   credential: process.env.NEXT_PUBLIC_TURN_CREDENTIAL,
  // },
];

const UPLOAD_CALL_RECORDING = gql`
  mutation UploadCallRecording(
    $recording: Upload!
    $roomId: String!
    $astroId: String!
    $astroName: String!
    $userId: String!
    $duration: Int!
    $callType: String!
  ) {
    uploadCallRecording(
      recording: $recording
      roomId: $roomId
      astroId: $astroId
      astroName: $astroName
      userId: $userId
      duration: $duration
      callType: $callType
    ) {
      success
      message
      fileUrl
      recording {
        id
        roomId
        astroId
        astroName
        userId
        duration
        callType
        recordingUrl
        createdAt
        updatedAt
      }
    }
  }
`;


const GET_USER_ACTIVE_CHAT_CALL = gql`
  query GetUserActiveChatCall {
    getUserActiveChatCall {
      success
      message
      data {
        type
        roomId
        callId
        sessionId
        userId
        astrologerId
        startTime
        endTime
        remainingSeconds
        timingAvailable
        durationSource
        isExpired
      }
    }
  }
`;

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

function formatTime(seconds) {
  if (seconds == null) return "--:--";
  const value = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
}

function getRoom(payload) {
  return payload?.room_id ?? payload?.roomId;
}

function positiveNumber(value) {
  if (value == null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

export default function CallPage({ astro_Name, astroImage } = {}) {
  const dispatch = useDispatch();
  const params = useParams();
  const roomId = Array.isArray(params.roomId) ? params.roomId[0] : params.roomId;
  const router = useRouter();
  const { socket, connectSocket } = useContext(SocketContext);
  const apollo = useApolloClient();
  const [uploadRecording] = useMutation(UPLOAD_CALL_RECORDING);

  const [remainingTime, setRemainingTime] = useState(null);
  const [callStatus, setCallStatus] = useState("Connecting...");
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [retryAvailable, setRetryAvailable] = useState(false);
  const [signalingSocket, setSignalingSocket] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [waveHeights, setWaveHeights] = useState(Array(20).fill(10));
  const [uploadStatus, setUploadStatus] = useState("");
  const [astroData, setAstroData] = useState(null);

  // CALL state survives replacement of the WebRTC peer.
  const pc = useRef(null);
  const remoteAudio = useRef(null);
  const localStream = useRef(null);
  const remoteStreamRef = useRef(null);
  const micPromiseRef = useRef(null);
  const muteRef = useRef(false);
  const activeSocketRef = useRef(null);
  const retryJoinRef = useRef(null);
  const negotiationRef = useRef(null);
  const activeSessionRef = useRef(null);
  const hasAnsweredRef = useRef(false);
  const hasConnectedRef = useRef(false);
  const initialTimerSetRef = useRef(false);
  const callEndTimeRef = useRef(null);
  const durationSourceRef = useRef("UNAVAILABLE");
  const endingRef = useRef(false);
  const lifetimeRef = useRef(null);
  const callInfoRef = useRef({ astroId: "", astroName: "", userId: "" });

  // Keep a single mixed recording for this room, across renegotiations.
  const recordingRef = useRef(null);
  const startingRecorderRef = useRef(false);

  // Use the latest context helpers without restarting signaling on every render.
  const dependenciesRef = useRef({});
  dependenciesRef.current = { connectSocket, apollo, router, dispatch, uploadRecording };

  const isCurrent = (lifetime) =>
    Boolean(lifetime && lifetimeRef.current === lifetime && !endingRef.current);

  const isCurrentNegotiation = (n) =>
    isCurrent(n?.lifetime) && negotiationRef.current === n && pc.current === n.peer;

  const loadRequestInfo = () => {
    const request = readStorage(`call_request_${roomId}`) || {};
    const activeRequest = readStorage("activeRequest") || {};
    const storedUser = readStorage("user") || {};

    callInfoRef.current = {
      astroId: activeSessionRef.current?.astrologerId ||
        request.astro_id || callInfoRef.current.astroId || "",
      astroName: activeRequest?.astrologer?.name ||
        callInfoRef.current.astroName || "",
      userId: activeSessionRef.current?.userId ||
        request.user_id || storedUser.id || callInfoRef.current.userId || "",
    };
    if (recordingRef.current) {
      recordingRef.current.info = { ...callInfoRef.current };
    }
    return request;
  };

  // =====================================================
  // RESTORE SERVER SESSION AND REMAINING TIME
  // =====================================================

  const restoreActiveCall = async (lifetime) => {
    const { data } = await dependenciesRef.current.apollo.query({
      query: GET_USER_ACTIVE_CHAT_CALL,
      fetchPolicy: "network-only",
    });

    if (!isCurrent(lifetime)) return null;

    const response = data?.getUserActiveChatCall;
    if (!response?.success) {
      throw new Error(response?.message || "Unable to verify active call");
    }

    const active = response.data;
    if (
      !active ||
      active.type !== "CALL" ||
      (active.roomId !== roomId && active.callId !== roomId)
    ) {
      return null;
    }

    // Never attach this page to a different database session.
    if (
      activeSessionRef.current &&
      activeSessionRef.current.sessionId !== active.sessionId
    ) {
      throw new Error("Active call session changed");
    }

    activeSessionRef.current = active;
    loadRequestInfo();

    if (
      active.timingAvailable &&
      active.remainingSeconds != null &&
      Number.isFinite(Number(active.remainingSeconds))
    ) {
      const remaining = Math.max(0, Number(active.remainingSeconds));
      const source = active.durationSource || "UNAVAILABLE";

      // Server-reported remainingSeconds avoids relying on browser/server
      // wall-clock synchronization. A small network delay is possible.
      callEndTimeRef.current = Date.now() + remaining * 1000;
      durationSourceRef.current = source;
      initialTimerSetRef.current = true;
      setRemainingTime(Math.ceil(remaining));
    }
    // If the API temporarily cannot calculate duration, keep the previous
    // deadline, rather than resetting the call to maximum_time.

    console.log("[RESTORE ACTIVE CALL]", {
      roomId,
      sessionId: active.sessionId,
      remainingSeconds: active.remainingSeconds,
      durationSource: active.durationSource,
    });

    return active;
  };

  // For the very first accepted answer only, keep the previous localStorage
  // fallback. It is never used to reset a resumed call.
  const initializeFirstTimer = () => {
    if (initialTimerSetRef.current || activeSessionRef.current) return;
    initialTimerSetRef.current = true;
    const request = loadRequestInfo();
    const minutes = positiveNumber(request.maximum_time);
    if (minutes === null) return;
    const seconds = Math.floor(minutes * 60);
    callEndTimeRef.current = Date.now() + seconds * 1000;
    durationSourceRef.current = "LOCAL_ESTIMATE";
    setRemainingTime(seconds);
  };

  const authoritativeExpiry = (active) =>
    active?.timingAvailable &&
    active.durationSource === "REDIS" &&
    active.isExpired === true;

  // =====================================================
  // AUDIO RECORDING
  // =====================================================

  const pauseRecording = () => {
    const record = recordingRef.current;
    if (!record) return;
    if (record.recorder.state === "recording") {
      try {
        record.recorder.pause();
      } catch (error) {
        console.warn("Unable to pause recording", error);
      }
    }
    if (record.segmentStart != null) {
      record.activeMs += Date.now() - record.segmentStart;
      record.segmentStart = null;
    }
  };

  const replaceRecordingSource = (record, kind, stream) => {
    const sourceKey = kind + "Source";
    const streamKey = kind + "Stream";
    if (record[streamKey] === stream && record[sourceKey]) return;
    try {
      record[sourceKey]?.disconnect();
    } catch {}
    record[sourceKey] = null;
    record[streamKey] = null;

    const tracks = stream?.getAudioTracks().filter(t => t.readyState === "live");
    if (!tracks?.length || record.context.state === "closed") return;

    const source = record.context.createMediaStreamSource(new MediaStream(tracks));
    source.connect(record.destination);
    record[sourceKey] = source;
    record[streamKey] = stream;
  };

  const startOrResumeRecording = async (lifetime) => {
    const local = localStream.current;
    const remote = remoteStreamRef.current;

    if (
      !isCurrent(lifetime) ||
      pc.current?.connectionState !== "connected" ||
      !local?.getAudioTracks().some(t => t.readyState === "live") ||
      !remote?.getAudioTracks().some(t => t.readyState === "live")
    ) return;

    const existing = recordingRef.current;

    if (existing) {
      // The app's new peer delivers a different remote MediaStream. Replace
      // only input sources; preserve recorder, mixed output and previous chunks.
      try {
        replaceRecordingSource(existing, "local", local);
        replaceRecordingSource(existing, "remote", remote);
        if (existing.recorder.state === "paused") existing.recorder.resume();
        if (existing.recorder.state === "recording" && existing.segmentStart == null) {
          existing.segmentStart = Date.now();
        }
      } catch (error) {
        console.error("Unable to resume recording", error);
      }
      return;
    }
    if (startingRecorderRef.current || !window.MediaRecorder) return;
    startingRecorderRef.current = true;

    let context;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      context = new AudioContextClass();
      if (context.state === "suspended") await context.resume();

      // State may have changed while awaiting the audio context.
      if (
        !isCurrent(lifetime) ||
        pc.current?.connectionState !== "connected" ||
        local !== localStream.current ||
        remote !== remoteStreamRef.current
      ) {
        await context.close();
        return;
      }

      const destination = context.createMediaStreamDestination();
      const mimeType = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/mp4",
      ].find(type => MediaRecorder.isTypeSupported(type));

      const recorder = new MediaRecorder(destination.stream, {
        ...(mimeType ? { mimeType } : {}),
        audioBitsPerSecond: 128000,
      });

      let resolveFinished;
      const finished = new Promise(resolve => { resolveFinished = resolve; });
      const record = {
        context, destination, recorder, finished,
        localSource: null, remoteSource: null,
        localStream: null, remoteStream: null,
        chunks: [], activeMs: 0, segmentStart: null,
        info: { ...callInfoRef.current },
      };

      replaceRecordingSource(record, "local", local);
      replaceRecordingSource(record, "remote", remote);

      recorder.ondataavailable = event => {
        if (event.data?.size) record.chunks.push(event.data);
      };

      recorder.onstop = async () => {
        // Capture metadata before navigating away; upload exactly one file
        // from this recording, not a new file on each reconnect.
        const info = { ...record.info };
        try {
          record.localSource?.disconnect();
          record.remoteSource?.disconnect();
          destination.stream.getTracks().forEach(track => track.stop());
          if (context.state !== "closed") await context.close();

          if (!record.chunks.length) return;
          const mime = recorder.mimeType || "audio/webm";
          const extension = mime.includes("ogg") ? "ogg" : mime.includes("mp4") ? "m4a" : "webm";
          const stamp = new Date().toISOString().replace(/[:.]/g, "-");
          const blob = new Blob(record.chunks, { type: mime });
          const file = new File([blob], `call-${roomId}-${stamp}.${extension}`, { type: mime });

          if (lifetimeRef.current === lifetime) setUploadStatus("Uploading call recording...");
          const { data } = await dependenciesRef.current.uploadRecording({
            variables: {
              recording: file,
              roomId,
              astroId: info.astroId,
              astroName: info.astroName,
              userId: info.userId,
              duration: Math.floor(record.activeMs / 1000),
              callType: "audio",
            },
          });
          if (!data?.uploadCallRecording?.success) {
            throw new Error(data?.uploadCallRecording?.message || "Recording upload failed");
          }
          if (lifetimeRef.current === lifetime) setUploadStatus("Recording uploaded successfully");
        } catch (error) {
          console.error("Call recording upload failed", error);
          if (lifetimeRef.current === lifetime) setUploadStatus("Recording upload failed");
        } finally {
          if (recordingRef.current === record) recordingRef.current = null;
          resolveFinished();
        }
      };

      recorder.onerror = event => {
        console.error("MediaRecorder error", event.error || event);
        if (lifetimeRef.current === lifetime) setUploadStatus("Recording error occurred");
      };

      recorder.start(1000);
      record.segmentStart = Date.now();
      recordingRef.current = record;
      console.log("[CALL RECORDING STARTED]", roomId);
    } catch (error) {
      console.error("Unable to start recording", error);
      if (context && context.state !== "closed") await context.close().catch(() => {});
    } finally {
      startingRecorderRef.current = false;
      if (
        !recordingRef.current &&
        isCurrent(lifetime) &&
        pc.current?.connectionState === "connected" &&
        remote !== remoteStreamRef.current
      ) {
        queueMicrotask(() => void startOrResumeRecording(lifetime));
      }
    }
  };

  const stopRecording = () => {
    const record = recordingRef.current;
    if (!record) return Promise.resolve();
    if (record.segmentStart != null) {
      record.activeMs += Date.now() - record.segmentStart;
      record.segmentStart = null;
    }
    if (record.recorder.state !== "inactive") {
      try {
        record.recorder.stop();
      } catch (error) {
        console.error("Unable to stop recording", error);
        return Promise.resolve();
      }
    }
    return record.finished;
  };

  // =====================================================
  // WEBRTC RESET: ONLY TRANSPORT, NEVER END THE SESSION
  // =====================================================

  const resetPeerConnection = () => {
    const old = pc.current;
    const previousNegotiation = negotiationRef.current;
    negotiationRef.current = null;
    pc.current = null;
    if (previousNegotiation?.timeout) clearTimeout(previousNegotiation.timeout);

    pauseRecording();

    if (old) {
      old.ontrack = null;
      old.onicecandidate = null;
      old.onicecandidateerror = null;
      old.onconnectionstatechange = null;
      old.oniceconnectionstatechange = null;
      old.onicegatheringstatechange = null;
      old.close();
    }

    remoteStreamRef.current = null;
    if (recordingRef.current) {
      try {
        replaceRecordingSource(recordingRef.current, "remote", null);
      } catch {}
    }
    if (remoteAudio.current) {
      remoteAudio.current.pause();
      remoteAudio.current.srcObject = null;
    }
    // Do not stop the microphone, clear callEndTimeRef, remove Redux request,
    // create another call, upload recording or emit call_ended_by_user here.
  };

  const getMicrophone = async (lifetime) => {
    const existing = localStream.current;
    if (existing?.getAudioTracks().some(track => track.readyState === "live")) {
      return existing;
    }

    if (!micPromiseRef.current) {
      existing?.getTracks().forEach(track => track.stop());
      localStream.current = null;
      const pending = navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 48000,
        },
      });
      micPromiseRef.current = pending;
    }
    const pending = micPromiseRef.current;
    try {
      const stream = await pending;
      if (!isCurrent(lifetime)) {
        stream.getTracks().forEach(track => track.stop());
        throw new Error("Call closed while accessing microphone");
      }
      stream.getAudioTracks().forEach(track => { track.enabled = !muteRef.current; });
      localStream.current = stream;
      return stream;
    } finally {
      if (micPromiseRef.current === pending) micPromiseRef.current = null;
    }
  };

  const playRemoteAudio = async () => {
    try {
      if (!remoteAudio.current?.srcObject) return;
      await remoteAudio.current.play();
      setAudioBlocked(false);
    } catch (error) {
      console.warn("Remote audio playback blocked", error);
      setAudioBlocked(true);
    }
  };

  const markReconnecting = (message = "Waiting for astrologer to reconnect...") => {
    if (endingRef.current) return;
    pauseRecording();
    setIsReconnecting(hasConnectedRef.current);
    setRetryAvailable(true);
    setCallStatus(message);
  };

  // Report transport statistics without logging TURN credentials or SDP.
  const logIceStats = async (peer, n) => {
    if (!peer || !isCurrentNegotiation(n)) return;
    try {
      const stats = await peer.getStats();
      if (!isCurrentNegotiation(n)) return;
      const local = [];
      const remote = [];
      const pairs = [];
      stats.forEach(report => {
        if (report.type === "local-candidate") local.push(report.candidateType);
        if (report.type === "remote-candidate") remote.push(report.candidateType);
        if (report.type === "candidate-pair") {
          pairs.push({
            state: report.state,
            nominated: report.nominated,
            localType: stats.get(report.localCandidateId)?.candidateType,
            remoteType: stats.get(report.remoteCandidateId)?.candidateType,
            protocol: stats.get(report.localCandidateId)?.protocol,
            requestsSent: report.requestsSent,
            responsesReceived: report.responsesReceived,
          });
        }
      });
      console.log("[USER ICE DIAGNOSTICS]", {
        roomId,
        connectionState: peer.connectionState,
        iceConnectionState: peer.iceConnectionState,
        iceGatheringState: peer.iceGatheringState,
        localCandidates: local,
        remoteCandidates: remote,
        pairs,
        generated: n.generated,
        sent: n.sent,
        received: n.received,
        added: n.added,
      });
    } catch (error) {
      console.warn("[USER ICE STATS ERROR]", error);
    }
  };

  const sendLocalCandidate = (n, activeSocket, candidate) => {
    if (!isCurrentNegotiation(n)) return;
    if (!activeSocket.connected || !n.answerReady) {
      n.localCandidates.push(candidate);
      return;
    }

    // Default contract is identical to the originally working mobile app.
    // Extended signaling is opt-in only after both clients/server support it.
    const payload = { room_id: roomId, candidate };
    if (n.taggedSignaling) {
      payload.negotiationId = n.id;
      if (activeSessionRef.current?.sessionId) {
        payload.sessionId = activeSessionRef.current.sessionId;
      }
    }
    activeSocket.emit("ice-candidate", payload);
    n.sent += 1;
    console.log("[USER ICE SENT]", {
      negotiationId: n.id,
      type: candidate.type,
      sdpMid: candidate.sdpMid,
      sdpMLineIndex: candidate.sdpMLineIndex,
      sent: n.sent,
    });
  };

  const flushLocalCandidates = (n, activeSocket) => {
    if (!isCurrentNegotiation(n) || !n.answerReady || !activeSocket.connected) return;
    const candidates = n.localCandidates.splice(0);
    for (const candidate of candidates) sendLocalCandidate(n, activeSocket, candidate);
  };

  // =====================================================
  // CREATE A FRESH PEER FOR EACH OFFER
  // =====================================================

  const createPeer = async (n, activeSocket) => {
    const peer = new RTCPeerConnection({
      iceServers: ICE_SERVERS,
      iceTransportPolicy: "relay",
    });
    n.peer = peer;
    pc.current = peer;

    peer.ontrack = event => {
      if (!isCurrentNegotiation(n)) return;
      const remote = event.streams?.[0] || new MediaStream([event.track]);
      remoteStreamRef.current = remote;

      if (remoteAudio.current) {
        remoteAudio.current.srcObject = remote;
        remoteAudio.current.muted = false;
        remoteAudio.current.volume = 1;
        void playRemoteAudio();
      }
      if (peer.connectionState === "connected") {
        void startOrResumeRecording(n.lifetime);
      }
    };

    peer.onicecandidate = event => {
      if (!isCurrentNegotiation(n)) return;
      if (!event.candidate) {
        console.log("[USER ICE GATHERING COMPLETE]", { generated: n.generated, sent: n.sent });
        return;
      }
      n.generated += 1;
      console.log("[USER LOCAL ICE]", {
        type: event.candidate.type,
        protocol: event.candidate.protocol,
        sdpMid: event.candidate.sdpMid,
        sdpMLineIndex: event.candidate.sdpMLineIndex,
        answerReady: n.answerReady,
      });

      // Wait for the app's SDP answer so ICE cannot race ahead of its
      // setRemoteDescription. The original candidate payload shape is kept.
      sendLocalCandidate(n, activeSocket, event.candidate);
    };

    peer.onicecandidateerror = event => {
      if (!isCurrentNegotiation(n)) return;
      console.warn("[USER ICE ERROR]", {
        code: event.errorCode,
        message: event.errorText,
      });
    };

    peer.onicegatheringstatechange = () => {
      if (isCurrentNegotiation(n)) {
        console.log("[USER ICE GATHERING STATE]", peer.iceGatheringState);
      }
    };

    peer.oniceconnectionstatechange = () => {
      if (!isCurrentNegotiation(n)) return;
      console.log("[USER ICE STATE]", peer.iceConnectionState);
      if (["failed", "disconnected"].includes(peer.iceConnectionState)) {
        void logIceStats(peer, n);
      }
    };

    peer.onconnectionstatechange = () => {
      if (!isCurrentNegotiation(n)) return;
      const state = peer.connectionState;
      console.log("[USER CALL PEER STATE]", state, n.id);

      if (state === "connected") {
        if (n.timeout) clearTimeout(n.timeout);
        n.timeout = null;
        hasConnectedRef.current = true;
        setIsReconnecting(false);
        setRetryAvailable(false);
        setCallStatus("Connected");
        void startOrResumeRecording(n.lifetime);
        void logIceStats(peer, n);
      } else if (state === "failed" || state === "disconnected") {
        // Keep the session and peer alive until a real new peer arrives or
        // the user manually requests a new negotiation.
        markReconnecting(hasConnectedRef.current
          ? "Waiting for astrologer to reconnect..."
          : "Audio connection interrupted. Retry if needed.");
        void logIceStats(peer, n);
        n.onConnectionLost?.();
      } else if (state === "connecting") {
        setCallStatus(hasConnectedRef.current ? "Reconnecting..." : "Connecting...");
      }
    };

    const stream = await getMicrophone(n.lifetime);
    if (!isCurrentNegotiation(n)) {
      peer.close();
      throw new Error("Peer replaced while accessing microphone");
    }
    stream.getAudioTracks().forEach(track => peer.addTrack(track, stream));
    return peer;
  };

  // =====================================================
  // FINAL CALL CLEANUP (ONLY FOR END OR UNMOUNT)
  // =====================================================

  const releaseMedia = () => {
    const recordingFinished = stopRecording();
    recordingRef.current = null;
    resetPeerConnection();
    localStream.current?.getTracks().forEach(track => track.stop());
    localStream.current = null;
    micPromiseRef.current = null;
    return recordingFinished;
  };

  const finishCall = async ({ notifyServer = false } = {}) => {
    if (endingRef.current) return;
    endingRef.current = true;
    setIsReconnecting(false);
    setCallStatus("Call ended");
    setRetryAvailable(false);
    const lifetime = lifetimeRef.current;
    loadRequestInfo();

    if (notifyServer) {
      const activeSocket = activeSocketRef.current;
      if (activeSocket) {
        // Socket.IO buffers an explicit end event while temporarily offline.
        // The backend must validate and finalize room/session idempotently.
        activeSocket.emit("call_ended_by_user", {
          room_id: roomId,
          astro_id: callInfoRef.current.astroId,
          sessionId: activeSessionRef.current?.sessionId,
        });
      } else {
        console.warn("No socket available to notify server of call end");
      }
    }

    callEndTimeRef.current = null;

    // Release microphone immediately; let final recorder data upload before
    // normal navigation (best effort if the browser itself is killed).
    await releaseMedia();
    if (lifetimeRef.current !== lifetime) return;
    dependenciesRef.current.dispatch(removeActiveRequest(roomId));
    dependenciesRef.current.router.push("/astrologer/call");
  };

  const handleEndCall = () => { void finishCall({ notifyServer: true }); };

  // =====================================================
  // ROOM LIFETIME: INDEPENDENT FROM SOCKET/PEER REPLACEMENT
  // =====================================================

  useEffect(() => {
    if (!roomId) return;
    const lifetime = {};
    lifetimeRef.current = lifetime;
    endingRef.current = false;
    hasAnsweredRef.current = false;
    hasConnectedRef.current = false;
    activeSessionRef.current = null;
    initialTimerSetRef.current = false;
    callEndTimeRef.current = null;
    durationSourceRef.current = "UNAVAILABLE";
    muteRef.current = false;
    callInfoRef.current = { astroId: "", astroName: "", userId: "" };
    setUploadStatus("");
    setRemainingTime(null);
    setIsMuted(false);
    setIsReconnecting(false);
    setRetryAvailable(false);
    setCallStatus("Connecting...");
    setAstroData(readStorage("activeRequest"));
    loadRequestInfo();

    return () => {
      // Navigation/unmount releases local resources, but is not a backend END.
      if (lifetimeRef.current === lifetime) {
        lifetimeRef.current = null;
        void releaseMedia();
      }
    };
    // Room identity is the lifetime boundary.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  // =====================================================
  // RESOLVE SOCKET ONCE, THEN ATTACH ROOM SIGNALING
  // =====================================================

  useEffect(() => {
    if (!roomId) return;
    const resolved = socket || dependenciesRef.current.connectSocket();
    if (resolved) setSignalingSocket(resolved);
    else setCallStatus("Socket unavailable");
  }, [socket, roomId]);

  useEffect(() => {
    const lifetime = lifetimeRef.current;
    const activeSocket = signalingSocket;
    if (!roomId || !lifetime || !activeSocket) return;

    activeSocketRef.current = activeSocket;
    let disposed = false;
    let creatingOffer = false;
    let queuedJoin = null;
    let deferredJoin = null;
    let lastPeerSocketId = null;
    let socketEpoch = 0;
    let offerEpoch = -1;
    let forceNextJoin = false;

    const isLive = () => !disposed && isCurrent(lifetime);
    const matchesRoom = payload => {
      const incomingRoom = getRoom(payload);
      return incomingRoom == null || incomingRoom === roomId;
    };
    const matchesSession = payload =>
      !payload?.sessionId ||
      !activeSessionRef.current?.sessionId ||
      payload.sessionId === activeSessionRef.current.sessionId;

    const joinExistingCall = () => {
      if (!isLive() || !activeSocket.connected) return;
      activeSocket.emit("join_call", { roomId });
      console.log("[USER JOIN CALL ROOM]", roomId, activeSocket.id);
    };

    const onConnect = () => {
      if (!isLive()) return;
      socketEpoch += 1;
      // Signaling reconnect and media reconnect are different. Do not close
      // an already connected media peer only because Socket.IO reconnects.
      const n = negotiationRef.current;
      if (n) flushLocalCandidates(n, activeSocket);
      if (!pc.current || pc.current.connectionState !== "connected") {
        setCallStatus(hasConnectedRef.current ? "Reconnecting..." : "Connecting...");
      }
      joinExistingCall();
    };

    const onDisconnect = () => {
      if (!isLive()) return;
      socketEpoch += 1;
      if (pc.current?.connectionState === "connected") {
        console.log("[USER SIGNALING DISCONNECTED] Existing media still connected");
        return;
      }
      // The in-flight peer can no longer finish reliable signaling.
      forceNextJoin = true;
      resetPeerConnection();
      markReconnecting("Signaling disconnected. Reconnecting...");
    };

    const handlePeerJoined = async (rawPayload = {}) => {
      const payload = rawPayload || {};
      if (!isLive() || !matchesRoom(payload) || !matchesSession(payload)) return;
      if (payload.role && !["astrologer", "astro"].includes(String(payload.role).toLowerCase())) return;

      const remoteSocketId = payload.socketId || null;
      const forced = forceNextJoin || payload.force === true;
      const previous = pc.current;
      const peerState = previous?.connectionState;
      const newRemote = Boolean(remoteSocketId && lastPeerSocketId && remoteSocketId !== lastPeerSocketId);
      const explicitRejoin = payload.isReconnect === true && Boolean(remoteSocketId && remoteSocketId !== lastPeerSocketId);

      if (creatingOffer) {
        if (newRemote || forced || explicitRejoin || offerEpoch !== socketEpoch) queuedJoin = payload;
        return;
      }

      // Legacy peer_joined can be emitted more than once. Never replace the
      // first offer or a healthy connection merely because a duplicate arrives.
      if (!forced && previous && ["new", "connecting", "connected"].includes(peerState)) {
        if (!newRemote && !explicitRejoin) {
          if (peerState === "connected" && !remoteSocketId) {
            // A legacy app rejoining before ICE notices the disconnect:
            // defer until actual transport loss, do not interrupt live audio.
            deferredJoin = payload;
          }
          console.log("[USER DUPLICATE PEER JOIN IGNORED]", { roomId, peerState });
          return;
        }
      }

      forceNextJoin = false;
      creatingOffer = true;
      const epoch = socketEpoch;
      offerEpoch = epoch;
      deferredJoin = null;
      lastPeerSocketId = remoteSocketId || lastPeerSocketId;
      // Only a successfully connected call is a resume. A DB ONGOING row
      // and an SDP answer alone do not mean WebRTC ever connected.
      const isResume = hasConnectedRef.current;

      setRetryAvailable(false);
      setIsReconnecting(isResume);
      setCallStatus(isResume ? "Reconnecting audio..." : "Connecting...");
      resetPeerConnection();

      let n;
      try {
        let active = activeSessionRef.current;
        // Do not block a normal offer on GraphQL. On a genuine resume, check
        // the existing session before renegotiating the original room.
        if (isResume) {
          try {
            active = await restoreActiveCall(lifetime);
          } catch (error) {
            console.warn("[RESTORE CALL API]", error);
            if (isLive() && epoch === socketEpoch) {
              markReconnecting("Unable to verify call. Retry connection.");
            }
            return;
          }
          if (!isLive() || !activeSocket.connected || epoch !== socketEpoch) return;
          if (!active) {
            setIsReconnecting(false);
            setCallStatus("No ongoing call found");
            return;
          }
          if (authoritativeExpiry(active)) {
            setIsReconnecting(false);
            setCallStatus("Call time expired; waiting for server");
            return;
          }
        }
        if (!isLive() || !activeSocket.connected || epoch !== socketEpoch) return;

        n = {
          id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          lifetime,
          peer: null,
          localCandidates: [],
          remoteCandidates: [],
          answerReady: false,
          applyingAnswer: false,
          timeout: null,
          generated: 0,
          sent: 0,
          received: 0,
          added: 0,
          // New protocol only when app and server explicitly advertise support.
          taggedSignaling: payload.supportsNegotiationId === true,
          onConnectionLost: () => {
            if (!deferredJoin || !isLive()) return;
            const next = deferredJoin;
            deferredJoin = null;
            void handlePeerJoined(next);
          },
        };
        negotiationRef.current = n;

        const peer = await createPeer(n, activeSocket);
        if (!isLive() || !isCurrentNegotiation(n) || !activeSocket.connected || epoch !== socketEpoch) return;

        const offer = await peer.createOffer({ offerToReceiveAudio: true });
        await peer.setLocalDescription(offer);
        if (!isLive() || !isCurrentNegotiation(n) || !activeSocket.connected || epoch !== socketEpoch) return;

        // Keep the former working event format for existing mobile builds.
        const offerPayload = { room_id: roomId, offer: peer.localDescription };
        if (n.taggedSignaling) {
          offerPayload.negotiationId = n.id;
          offerPayload.isReconnect = isResume;
          if (active?.sessionId) offerPayload.sessionId = active.sessionId;
        }
        activeSocket.emit("offer", offerPayload);

        console.log("[USER OFFER SENT]", {
          roomId,
          negotiationId: n.id,
          isResume,
          taggedSignaling: n.taggedSignaling,
        });

        // Diagnostics only: never destroy a peer that is still checking ICE.
        n.timeout = setTimeout(() => {
          if (!isLive() || !isCurrentNegotiation(n) || peer.connectionState === "connected") return;
          console.warn("[USER ICE STILL CONNECTING]", n.id);
          void logIceStats(peer, n);
          setRetryAvailable(true);
          setCallStatus(isResume ? "Still reconnecting audio..." : "Still connecting audio...");
        }, 30000);
      } catch (error) {
        if (!isLive()) return;
        console.error("[USER OFFER ERROR]", error);
        if (n && negotiationRef.current === n) resetPeerConnection();
        markReconnecting("Unable to connect audio. Retry connection.");
      } finally {
        creatingOffer = false;
        if (queuedJoin && isLive()) {
          const next = queuedJoin;
          queuedJoin = null;
          void handlePeerJoined(next);
        }
      }
    };

    const addCandidate = async (n, candidate) => {
      if (!isLive() || !isCurrentNegotiation(n)) return;
      try {
        await n.peer.addIceCandidate(new RTCIceCandidate(candidate));
        if (!isCurrentNegotiation(n)) return;
        n.added += 1;
        console.log("[USER REMOTE ICE ADDED]", {
          negotiationId: n.id,
          added: n.added,
        });
      } catch (error) {
        console.warn("[USER REMOTE ICE ERROR]", error);
      }
    };

    const handleAnswer = async (payload = {}) => {
      const n = negotiationRef.current;
      if (!isLive() || !n || !matchesRoom(payload) || !matchesSession(payload)) return;
      if (payload.negotiationId && payload.negotiationId !== n.id) return;
      if (n.taggedSignaling && !payload.negotiationId) {
        console.warn("[USER UNTAGGED ANSWER] Check signaling forwarding");
        return;
      }
      const peer = n.peer;
      if (!payload.answer || !peer || peer.signalingState !== "have-local-offer" || n.applyingAnswer) return;

      n.applyingAnswer = true;
      try {
        await peer.setRemoteDescription(new RTCSessionDescription(payload.answer));
        if (!isCurrentNegotiation(n) || !isLive()) return;

        // The app has answered; send buffered candidates now, not during
        // its asynchronous offer/remote-description setup.
        n.answerReady = true;
        flushLocalCandidates(n, activeSocket);
        for (const candidate of n.remoteCandidates.splice(0)) {
          if (!isCurrentNegotiation(n)) return;
          await addCandidate(n, candidate);
        }

        const firstAnswer = !hasAnsweredRef.current;
        hasAnsweredRef.current = true;
        if (firstAnswer) initializeFirstTimer();
        console.log("[USER ANSWER ACCEPTED]", n.id);

        // Timer restore must not delay SDP/ICE processing.
        void restoreActiveCall(lifetime).catch(error => {
          console.warn("[RESTORE CALL TIMER]", error);
        });
      } catch (error) {
        if (isLive()) console.error("[USER ANSWER ERROR]", error);
      } finally {
        n.applyingAnswer = false;
      }
    };

    const handleIceCandidate = async (payload = {}) => {
      const n = negotiationRef.current;
      if (!isLive() || !n || !matchesRoom(payload) || !matchesSession(payload) || !payload.candidate) return;
      if (payload.negotiationId && payload.negotiationId !== n.id) {
        console.warn("[USER STALE ICE IGNORED]", payload.negotiationId);
        return;
      }
      if (n.taggedSignaling && !payload.negotiationId) {
        console.warn("[USER UNTAGGED ICE] Check signaling forwarding");
        return;
      }

      let candidate = payload.candidate;
      if (typeof candidate === "string") {
        try { candidate = JSON.parse(candidate); }
        catch {
          candidate = {
            candidate,
            sdpMid: payload.sdpMid,
            sdpMLineIndex: payload.sdpMLineIndex,
          };
        }
      }
      if (!candidate || typeof candidate.candidate !== "string") {
        console.warn("[USER INVALID ICE PAYLOAD]");
        return;
      }

      n.received += 1;
      console.log("[USER REMOTE ICE RECEIVED]", {
        negotiationId: n.id,
        sdpMid: candidate.sdpMid,
        sdpMLineIndex: candidate.sdpMLineIndex,
        received: n.received,
        remoteDescription: Boolean(n.peer?.remoteDescription),
      });

      if (!n.answerReady || !n.peer?.remoteDescription) {
        if (n.remoteCandidates.length < 256) n.remoteCandidates.push(candidate);
        return;
      }
      await addCandidate(n, candidate);
    };

    const onRemoteEnd = (payload = {}) => {
      if (!isLive() || !matchesRoom(payload) || !matchesSession(payload)) return;
      void finishCall({ notifyServer: false });
    };

    const onResumeFailed = (payload = {}) => {
      if (!isLive() || !matchesRoom(payload)) return;
      setRetryAvailable(true);
      setCallStatus(payload.message || "Unable to resume call");
    };

    const retryJoin = () => {
      if (!isLive() || creatingOffer || pc.current?.connectionState === "connected") return;
      forceNextJoin = true;
      setRetryAvailable(false);
      setCallStatus("Requesting audio connection...");
      if (!activeSocket.connected) {
        activeSocket.connect?.();
        setRetryAvailable(true);
        return;
      }
      // Explicit user retry, not a periodic join loop. Wait for peer_joined.
      joinExistingCall();
      setRetryAvailable(true);
    };
    retryJoinRef.current = retryJoin;

    const handlers = [
      ["connect", onConnect],
      ["disconnect", onDisconnect],
      ["peer_joined", handlePeerJoined],
      ["answer", handleAnswer],
      ["ice-candidate", handleIceCandidate],
      ["call_ended_by_astrologer", onRemoteEnd],
      ["call_ended_by_admin", onRemoteEnd],
      ["call_resume_failed", onResumeFailed],
    ];
    handlers.forEach(([name, fn]) => activeSocket.on(name, fn));
    if (activeSocket.connected) onConnect();

    return () => {
      disposed = true;
      queuedJoin = null;
      deferredJoin = null;
      if (retryJoinRef.current === retryJoin) retryJoinRef.current = null;
      handlers.forEach(([name, fn]) => activeSocket.off(name, fn));
      if (activeSocketRef.current === activeSocket) {
        activeSocketRef.current = null;
        resetPeerConnection();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, signalingSocket]);

  // =====================================================
  // DEADLINE-BASED TIMER: DOES NOT RESET/PAUSE ON RECONNECT
  // =====================================================

  useEffect(() => {
    if (!roomId) return;
    let checkingExpiry = false;
    let nextExpiryCheck = 0;
    const tick = async () => {
      if (endingRef.current || callEndTimeRef.current == null) return;
      const seconds = Math.max(0, Math.ceil((callEndTimeRef.current - Date.now()) / 1000));
      setRemainingTime(seconds);
      // Backend owns final wallet settlement. Preserve automatic ending
      // for a confirmed Redis allocation only, after rechecking the API.
      if (seconds > 0 || durationSourceRef.current !== "REDIS" ||
          checkingExpiry || Date.now() < nextExpiryCheck) return;
      checkingExpiry = true;
      nextExpiryCheck = Date.now() + 5000;
      const lifetime = lifetimeRef.current;
      try {
        const active = await restoreActiveCall(lifetime);
        if (!isCurrent(lifetime)) return;
        if (authoritativeExpiry(active)) await finishCall({ notifyServer: true });
        else if (!active && activeSessionRef.current) await finishCall({ notifyServer: false });
      } catch (error) {
        console.warn("Unable to confirm call expiry", error);
      } finally {
        checkingExpiry = false;
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [roomId]);

  // =====================================================
  // REMOTE VOICE WAVE (REBUILDS AFTER PEER RECONNECTION)
  // =====================================================

  useEffect(() => {
    if (callStatus !== "Connected") return;
    const stream = remoteStreamRef.current;
    if (!stream) return;
    let context, source, frame;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      context = new AudioContextClass();
      const analyser = context.createAnalyser();
      analyser.fftSize = 64;
      source = context.createMediaStreamSource(stream);
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const animate = () => {
        analyser.getByteFrequencyData(data);
        setWaveHeights(Array.from(data).slice(0, 20).map(value => Math.max(10, value / 2)));
        frame = requestAnimationFrame(animate);
      };
      animate();
    } catch (error) {
      console.warn("Voice wave animation unavailable", error);
    }
    return () => {
      if (frame != null) cancelAnimationFrame(frame);
      source?.disconnect();
      if (context && context.state !== "closed") void context.close().catch(() => {});
    };
  }, [callStatus]);

  const toggleMute = () => {
    if (endingRef.current) return;
    muteRef.current = !muteRef.current;
    localStream.current?.getAudioTracks().forEach(track => { track.enabled = !muteRef.current; });
    setIsMuted(muteRef.current);
  };

  return (
    <div className="flex items-center justify-center h-screen overflow-hidden bg-[#120a18e7] relative">

      <div className="absolute w-[400px] h-[400px] bg-purple-600 opacity-20 blur-3xl rounded-full top-[-100px] left-[-100px]" />

      <div className="absolute w-[500px] h-[500px] bg-violet-500 opacity-20 blur-3xl rounded-full bottom-[-100px] right-[-100px]" />

      <div className="md:w-3/5 overflow-hidden w-full shadow-lg rounded-3xl flex flex-col md:h-[95vh] h-[100vh]">

        <div className="flex flex-col w-full rounded-3xl shadow-xl items-center justify-between py-10 h-full bg-gray-900 text-white">

          {/* ASTROLOGER DETAILS */}

          <div className="flex flex-col items-center gap-3">

            <Image
              width={100}
              height={100}
              src={astroImage ? `${BASE_URL || ""}${astroImage}` : "/man.png"}
              alt={
                astroData?.astrologer?.name || "Astrologer"
              }
              className="rounded-full object-cover"
            />

            <h2 className="text-xl">
              {astroData?.astrologer?.name || astro_Name || "Astrologer"}
            </h2>

            <div className="flex items-center gap-2 mt-2 text-green-400">
              <span className="w-2 h-2 bg-green-400 rounded-full text-xs animate-pulse" />
              {callStatus}
            </div>

          </div>

          {/* CALL TIMER AND WAVE */}

          <div className="flex flex-col items-center">

            {remainingTime !== null && (
              <p className="mb-2 text-lg">
                Time Left: {formatTime(remainingTime)}
              </p>
            )}

            {(isReconnecting || retryAvailable) && (
              <div className="text-sm text-yellow-300 text-center">
                {isReconnecting && <p>Waiting for the astrologer to reconnect to this call.</p>}
                {retryAvailable && (
                  <button
                    type="button"
                    className="mt-2 underline"
                    onClick={() => retryJoinRef.current?.()}
                  >
                    Retry connection
                  </button>
                )}
              </div>
            )}
            {callStatus === "Connected" && audioBlocked && (
              <button
                className="mt-2 text-sm underline"
                onClick={() => playRemoteAudio()}
              >
                Tap to enable audio
              </button>
            )}

            <div className="flex items-end justify-center gap-1 h-20 mt-4">

              {waveHeights.map((height, index) => (
                <div
                  key={index}
                  className="w-2 bg-green-400 rounded-full transition-all duration-75"
                  style={{
                    height: `${height}px`,
                  }}
                />
              ))}

            </div>

          </div>

          {/* REMOTE AUDIO */}

          <audio
            ref={remoteAudio}
            autoPlay
            playsInline
          />

          {/* CALL CONTROLS */}

          <div className="flex gap-6 w-full items-center justify-center">

            <button
              onClick={toggleMute}
              className="w-18 h-18 bg-gray-200 rounded-full flex items-center justify-center shadow-2xl"
            >
              {isMuted ? (
                <svg width={25} height={25} viewBox="0 0 640 640">
                  <path
                    fill="rgb(230, 54, 18)"
                    d="M73 39.1C63.6 29.7 48.4 29.7 39.1 39.1C29.8 48.5 29.7 63.7 39 73.1L567 601.1C576.4 610.5 591.6 610.5 600.9 601.1C610.2 591.7 610.3 576.5 600.9 567.2L456.7 422.8C490.9 388.2 512 340.6 512 288L512 248C512 234.7 501.3 224 488 224C474.7 224 464 234.7 464 248L464 288C464 327.3 448.3 362.9 422.7 388.9L388.8 355C405.6 337.7 416 314 416 288L416 160C416 107 373 64 320 64C267 64 224 107 224 160L224 190.2L73 39.2zM371.3 473.1L329.9 431.7C326.6 431.9 323.4 432 320.1 432C240.6 432 176.1 367.5 176.1 288L176.1 277.8L132.5 234.2C129.7 238.1 128.1 242.9 128.1 248L128.1 288C128.1 385.9 201.4 466.7 296.1 478.5L296.1 528L248.1 528C234.8 528 224.1 538.7 224.1 552C224.1 565.3 234.8 576 248.1 576L392.1 576C405.4 576 416.1 565.3 416.1 552C416.1 538.7 405.4 528 392.1 528L344.1 528L344.1 478.5C353.4 477.3 362.5 475.5 371.4 473.1z"
                  />
                </svg>
              ) : (
                <svg width={25} height={25} viewBox="0 0 640 640">
                  <path
                    fill="rgb(12, 208, 22)"
                    d="M320 64C267 64 224 107 224 160L224 288C224 341 267 384 320 384C373 384 416 341 416 288L416 160C416 107 373 64 320 64zM176 248C176 234.7 165.3 224 152 224C138.7 224 128 234.7 128 248L128 288C128 385.9 201.3 466.7 296 478.5L296 528L248 528C234.7 528 224 538.7 224 552C224 565.3 234.7 576 248 576L392 576C405.3 576 416 565.3 416 552L416 528L344 528L344 478.5C438.7 466.7 512 385.9 512 288L512 248C512 234.7 501.3 224 488 224C474.7 224 464 234.7 464 248L464 288C464 367.5 399.5 432 320 432C240.5 432 176 367.5 176 288L176 248z"
                  />
                </svg>
              )}
            </button>

            <button
              onClick={handleEndCall}
              disabled={endingRef.current}
              className="w-18 h-18 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center shadow-2xl"
            >
              <svg width={25} height={25} viewBox="0 0 640 640">
                <path
                  fill="rgb(255, 255, 255)"
                  d="M567 39.1C576.4 29.7 591.6 29.7 600.9 39.1C610.2 48.5 610.3 63.7 600.9 73L73 601.1C63.6 610.5 48.4 610.5 39.1 601.1C29.8 591.7 29.7 576.5 39.1 567.2L173.5 432.6C121.2 374.5 83.6 302.8 66.8 223.4C50.7 147.1 105.9 84.6 170.5 66.9L176 65.4C195.7 60 216.3 70.1 224.1 88.9L264.6 186.2C271.5 202.7 266.7 221.8 252.8 233.2L208.7 269.3C221.6 297.8 238.3 324.1 258.2 347.8L567 39.1zM416.6 573.1C353.6 559.7 295.3 533.3 244.9 496.8L329.8 412C342 420.2 354.8 427.6 368.1 434.2L406.7 387C418 373.1 437.1 368.4 453.7 375.2L551 415.8C569.8 423.6 579.9 444.2 574.5 463.9L573 469.4C555.4 534 492.8 589.2 416.6 573.1z"
                />
              </svg>
            </button>

          </div>

          {uploadStatus && (
            <p className="text-xs text-gray-400">
              {uploadStatus}
            </p>
          )}

        </div>
      </div>
    </div>
  );
}