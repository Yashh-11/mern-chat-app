import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FiMic,
  FiMicOff,
  FiVideo,
  FiVideoOff,
  FiMonitor,
  FiMessageSquare,
  FiPhoneOff,
  FiCopy,
  FiSend,
  FiUsers,
} from 'react-icons/fi';

import { getSocket } from '../services/socket';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

/**
 * Google Meet style room: WebRTC audio/video, screen sharing and chat.
 * Signalling runs over the same Socket.IO connection used by the messenger.
 */
const MeetingRoomPage = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const me = useSelector((state) => state.auth.user);

  const [peers, setPeers] = useState([]); // [{ socketId, user, stream }]
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('Connecting...');

  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const peerConnections = useRef({}); // socketId -> RTCPeerConnection
  const socketRef = useRef(null);
  const chatEndRef = useRef(null);

  // ---- Create a peer connection to one remote participant -------------
  const createPeerConnection = useCallback((targetId, user) => {
    const pc = new RTCPeerConnection(ICE_SERVERS);

    // Send our local tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current);
      });
    }

    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit('meeting:ice-candidate', {
          to: targetId,
          candidate: event.candidate,
        });
      }
    };

    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      setPeers((prev) => {
        const exists = prev.find((p) => p.socketId === targetId);
        if (exists) {
          return prev.map((p) =>
            p.socketId === targetId ? { ...p, stream: remoteStream } : p
          );
        }
        return [...prev, { socketId: targetId, user, stream: remoteStream }];
      });
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        setPeers((prev) => prev.filter((p) => p.socketId !== targetId));
      }
    };

    peerConnections.current[targetId] = pc;
    return pc;
  }, []);

  // ---- Set up local media + signalling --------------------------------
  useEffect(() => {
    let cancelled = false;

    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (cancelled) return;

        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        setStatus('Connected');

        const socket = getSocket();
        socketRef.current = socket;
        if (!socket) {
          setStatus('No socket connection - is the backend running?');
          return;
        }

        socket.emit('meeting:join', { roomId, user: { _id: me._id, name: me.name } });

        // Existing peers: we are the newcomer, so we send the offers
        socket.on('meeting:peers', async ({ peers: existing }) => {
          for (const p of existing) {
            const pc = createPeerConnection(p.socketId, p.user);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            socket.emit('meeting:offer', {
              to: p.socketId,
              offer,
              user: { _id: me._id, name: me.name },
            });
          }
        });

        // Someone new arrived: they will send us an offer
        socket.on('meeting:user-joined', ({ socketId, user }) => {
          setPeers((prev) =>
            prev.some((p) => p.socketId === socketId)
              ? prev
              : [...prev, { socketId, user, stream: null }]
          );
        });

        socket.on('meeting:offer', async ({ from, offer, user }) => {
          const pc = createPeerConnection(from, user);
          await pc.setRemoteDescription(new RTCSessionDescription(offer));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('meeting:answer', { to: from, answer });
        });

        socket.on('meeting:answer', async ({ from, answer }) => {
          const pc = peerConnections.current[from];
          if (pc) await pc.setRemoteDescription(new RTCSessionDescription(answer));
        });

        socket.on('meeting:ice-candidate', async ({ from, candidate }) => {
          const pc = peerConnections.current[from];
          if (pc && candidate) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (e) {
              /* candidate may arrive before the description */
            }
          }
        });

        socket.on('meeting:user-left', ({ socketId }) => {
          setPeers((prev) => prev.filter((p) => p.socketId !== socketId));
          if (peerConnections.current[socketId]) {
            peerConnections.current[socketId].close();
            delete peerConnections.current[socketId];
          }
        });

        socket.on('meeting:chat', ({ message }) => {
          setMessages((prev) => [...prev, message]);
        });
      } catch (err) {
        setStatus('Camera / microphone permission denied');
        setCamOn(false);
        setMicOn(false);
      }
    };

    start();

    return () => {
      cancelled = true;
      const socket = socketRef.current;
      if (socket) {
        socket.emit('meeting:leave', { roomId });
        socket.off('meeting:peers');
        socket.off('meeting:user-joined');
        socket.off('meeting:offer');
        socket.off('meeting:answer');
        socket.off('meeting:ice-candidate');
        socket.off('meeting:user-left');
        socket.off('meeting:chat');
      }
      Object.values(peerConnections.current).forEach((pc) => pc.close());
      peerConnections.current = {};
      if (localStreamRef.current) localStreamRef.current.getTracks().forEach((t) => t.stop());
      if (screenStreamRef.current) screenStreamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, [roomId, me._id, me.name, createPeerConnection]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, showChat]);

  // ---- Controls -------------------------------------------------------
  const toggleMic = () => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      setMicOn(track.enabled);
    }
  };

  const toggleCam = () => {
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      setCamOn(track.enabled);
    }
  };

  const toggleShare = async () => {
    if (!sharing) {
      try {
        const screen = await navigator.mediaDevices.getDisplayMedia({ video: true });
        screenStreamRef.current = screen;
        const screenTrack = screen.getVideoTracks()[0];

        // Replace the outgoing video track on every peer connection
        Object.values(peerConnections.current).forEach((pc) => {
          const sender = pc.getSenders().find((s) => s.track && s.track.kind === 'video');
          if (sender) sender.replaceTrack(screenTrack);
        });

        if (localVideoRef.current) localVideoRef.current.srcObject = screen;
        setSharing(true);

        screenTrack.onended = () => stopShare();
      } catch (e) {
        /* user cancelled the picker */
      }
    } else {
      stopShare();
    }
  };

  const stopShare = () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
    }
    const camTrack = localStreamRef.current?.getVideoTracks()[0];
    Object.values(peerConnections.current).forEach((pc) => {
      const sender = pc.getSenders().find((s) => s.track && s.track.kind === 'video');
      if (sender && camTrack) sender.replaceTrack(camTrack);
    });
    if (localVideoRef.current) localVideoRef.current.srcObject = localStreamRef.current;
    setSharing(false);
  };

  const sendChat = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const message = { from: me.name, text, at: new Date().toISOString() };
    socketRef.current?.emit('meeting:chat', { roomId, message });
    setMessages((prev) => [...prev, message]);
    setDraft('');
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const leave = () => {
    socketRef.current?.emit('meeting:leave', { roomId });
    navigate('/meet');
  };

  return (
    <div className="meeting-stage">
      <div
        className="d-flex align-items-center justify-content-between px-3 px-md-4 py-3"
        style={{ borderBottom: '1px solid #1e293b' }}
      >
        <div className="d-flex align-items-center gap-3">
          <span className="brand-mark" style={{ background: 'linear-gradient(135deg,#4f46e5,#06b6d4)' }}>
            <FiVideo />
          </span>
          <div>
            <div className="fw-bold" style={{ fontSize: '1rem' }}>
              MERN Meet
            </div>
            <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>{status}</div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <span className="badge" style={{ background: '#1e293b', color: '#cbd5e1' }}>
            <FiUsers className="me-1" /> {peers.length + 1}
          </span>
          <button type="button" className="btn btn-soft btn-sm" onClick={copyCode}>
            <FiCopy className="me-1" /> {copied ? 'Copied!' : roomId}
          </button>
        </div>
      </div>

      <div className="d-flex flex-grow-1" style={{ minHeight: 0 }}>
        <div className="flex-grow-1 d-flex flex-column" style={{ minWidth: 0 }}>
          <div className="video-grid">
            <div className={`video-tile ${sharing ? 'screen-share' : ''}`}>
              <video ref={localVideoRef} autoPlay playsInline muted />
              {!camOn && !sharing && (
                <div className="tile-placeholder">
                  <div className="tile-avatar">{me.name?.charAt(0).toUpperCase()}</div>
                  <span>Camera off</span>
                </div>
              )}
              <span className="tile-label">You {sharing ? '(sharing)' : ''}</span>
              {!micOn && (
                <span className="tile-muted">
                  <FiMicOff />
                </span>
              )}
            </div>

            {peers.map((p) => (
              <RemoteVideo key={p.socketId} peer={p} />
            ))}
          </div>

          <div className="meeting-controls">
            <button
              type="button"
              className={`control-btn ${micOn ? '' : 'danger'}`}
              onClick={toggleMic}
              title={micOn ? 'Mute' : 'Unmute'}
            >
              {micOn ? <FiMic /> : <FiMicOff />}
            </button>
            <button
              type="button"
              className={`control-btn ${camOn ? '' : 'danger'}`}
              onClick={toggleCam}
              title={camOn ? 'Turn camera off' : 'Turn camera on'}
            >
              {camOn ? <FiVideo /> : <FiVideoOff />}
            </button>
            <button
              type="button"
              className={`control-btn ${sharing ? 'active' : ''}`}
              onClick={toggleShare}
              title="Share your screen"
            >
              <FiMonitor />
            </button>
            <button
              type="button"
              className={`control-btn ${showChat ? 'active' : ''}`}
              onClick={() => setShowChat((s) => !s)}
              title="Chat"
            >
              <FiMessageSquare />
            </button>
            <button type="button" className="control-btn danger" onClick={leave} title="Leave">
              <FiPhoneOff />
            </button>
          </div>
        </div>

        {showChat && (
          <aside className="meeting-sidebar">
            <div className="px-3 py-3" style={{ borderBottom: '1px solid #1e293b' }}>
              <div className="fw-bold">In-call messages</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Messages are visible to everyone in the call
              </div>
            </div>

            <div className="meeting-chat-list">
              {messages.length === 0 && (
                <div className="text-center" style={{ color: '#64748b', fontSize: '0.85rem' }}>
                  No messages yet. Say hello!
                </div>
              )}
              {messages.map((m, i) => (
                <div className="meeting-chat-item" key={`${m.at}-${i}`}>
                  <div className="who">{m.from}</div>
                  <div>{m.text}</div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={sendChat} className="p-3 d-flex gap-2" style={{ borderTop: '1px solid #1e293b' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Send a message..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                style={{ background: '#1e293b', border: '1px solid #334155', color: '#f1f5f9' }}
              />
              <button type="submit" className="btn btn-brand btn-icon">
                <FiSend />
              </button>
            </form>
          </aside>
        )}
      </div>
    </div>
  );
};

/** A single remote participant tile. */
const RemoteVideo = ({ peer }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current && peer.stream) ref.current.srcObject = peer.stream;
  }, [peer.stream]);

  return (
    <div className="video-tile">
      <video ref={ref} autoPlay playsInline />
      <span className="tile-label">{peer.user?.name || 'Guest'}</span>
    </div>
  );
};

export default MeetingRoomPage;
