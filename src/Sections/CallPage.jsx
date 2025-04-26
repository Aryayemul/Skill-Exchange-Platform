import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiMic, FiMicOff, FiVideo, FiVideoOff, FiPhone, FiMessageSquare, FiMaximize, FiMinimize } from 'react-icons/fi';
import { useUser } from '../contexts/UserContext';

const CallPage = () => {
  const { userId: calleeId } = useParams();
  const { currentUser } = useUser();
  const navigate = useNavigate();

  // Refs
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  
  // State
  const [isCallActive, setIsCallActive] = useState(false);
  const [isCallIncoming, setIsCallIncoming] = useState(false);
  const [callType] = useState('video');
  const [isRinging, setIsRinging] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [callStartTime, setCallStartTime] = useState(null);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [calleeInfo, setCalleeInfo] = useState({ name: 'Loading...', image: null });
  const [error, setError] = useState(null);

  // Media stream references
  const localStream = useRef(null);
  const remoteStream = useRef(null);
  const durationTimer = useRef(null);

  // Fetch callee info and initialize call
  useEffect(() => {
    const fetchCalleeInfo = async () => {
      try {
        // Simulated API call
        await new Promise(resolve => setTimeout(resolve, 500));
        setCalleeInfo({
          name: ['Demo caller', 'Demo caller', 'Demo caller'][Math.floor(Math.random() * 3)],
          image: null
        });

        // Simulate incoming/outgoing call
        Math.random() > 0.7 ? simulateIncomingCall() : initiateOutgoingCall();
      } catch (err) {
        setError('Failed to load user information');
      }
    };

    fetchCalleeInfo();

    return () => {
      endCall();
      if (durationTimer.current) clearInterval(durationTimer.current);
    };
  }, [calleeId]);

  // Media handling
  const getMediaStream = async () => {
    try {
      const constraints = {
        audio: true,
        video: callType === 'video' ? { facingMode: "user" } : false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      localStream.current = stream;
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      return stream;
    } catch (err) {
      setError('Permission denied - Please allow camera/microphone access');
      return null;
    }
  };

  // Call control functions
  const initiateOutgoingCall = async () => {
    setIsRinging(true);
    const stream = await getMediaStream();
    if (!stream) return;

    setTimeout(() => {
      if (Math.random() > 0.5) {
        handleCallConnected();
      } else {
        setError('User unavailable');
        endCall();
      }
    }, 3000);
  };

  const simulateIncomingCall = () => {
    setIsCallIncoming(true);
    setIsRinging(true);
  };

  const handleCallConnected = () => {
    setIsRinging(false);
    setIsCallActive(true);
    setCallStartTime(Date.now());
    durationTimer.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
    simulateRemoteStream();
  };

  const answerCall = async () => {
    setIsCallIncoming(false);
    const stream = await getMediaStream();
    stream && handleCallConnected();
  };

  const simulateRemoteStream = () => {
    setTimeout(() => {
      if (remoteVideoRef.current && localVideoRef.current) {
        remoteStream.current = new MediaStream(localStream.current.getTracks());
        remoteVideoRef.current.srcObject = remoteStream.current;
      }
    }, 1000);
  };

  const endCall = () => {
    setIsCallActive(false);
    setIsRinging(false);
    setCallDuration(0);
    
    // Stop all media tracks
    [localStream.current, remoteStream.current].forEach(stream => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    });

    // Clear refs
    localStream.current = null;
    remoteStream.current = null;
    
    if (durationTimer.current) clearInterval(durationTimer.current);
  };

  // Control handlers
  const toggleMedia = (type) => {
    if (!localStream.current) return;

    const tracks = type === 'audio' 
      ? localStream.current.getAudioTracks()
      : localStream.current.getVideoTracks();

    tracks.forEach(track => track.enabled = !track.enabled);

    type === 'audio' 
      ? setIsAudioEnabled(prev => !prev)
      : setIsVideoEnabled(prev => !prev);
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`h-screen bg-gray-900 flex flex-col ${isFullScreen ? 'fixed inset-0 z-50' : ''}`}>
      {/* Header */}
      <div className="bg-gray-800 p-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <div>
            <h1 className="text-white font-semibold text-lg">{calleeInfo.name}</h1>
            <p className="text-gray-400 text-sm">
              {isRinging ? 'Ringing...' : 
               isCallActive ? formatDuration(callDuration) : 
               'Call ended'}
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="text-gray-400 hover:text-white"
          >
            {isFullScreen ? <FiMinimize size={24} /> : <FiMaximize size={24} />}
          </button>
          <button 
            onClick={() => navigate(`/chat/${calleeId}`)}
            className="text-gray-400 hover:text-white"
          >
            <FiMessageSquare size={24} />
          </button>
        </div>
      </div>

      {/* Video Area */}
      <div className="flex-1 relative bg-black">
        {/* Remote Video */}
        {isCallActive ? (
          <video 
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="w-32 h-32 rounded-full bg-gray-700 flex items-center justify-center text-white text-4xl">
              {calleeInfo.name.charAt(0)}
            </div>
            <p className="text-white mt-4 text-xl">
              {isRinging ? (isCallIncoming ? 'Incoming Call' : 'Calling...') : error}
            </p>
          </div>
        )}

        {/* Local Video Preview */}
        {localStream.current && callType === 'video' && (
          <div className="absolute bottom-4 right-4 w-48 h-32 rounded-lg overflow-hidden border-2 border-gray-700">
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="bg-gray-800 p-6 flex justify-center gap-6">
        {isCallActive ? (
          <>
            <button
              onClick={() => toggleMedia('audio')}
              className={`p-4 rounded-full ${isAudioEnabled ? 'bg-gray-700' : 'bg-red-600'}`}
            >
              {isAudioEnabled ? <FiMic size={24} /> : <FiMicOff size={24} />}
            </button>

            {callType === 'video' && (
              <button
                onClick={() => toggleMedia('video')}
                className={`p-4 rounded-full ${isVideoEnabled ? 'bg-gray-700' : 'bg-red-600'}`}
              >
                {isVideoEnabled ? <FiVideo size={24} /> : <FiVideoOff size={24} />}
              </button>
            )}

            <button 
              onClick={endCall}
              className="p-4 rounded-full bg-red-600 hover:bg-red-700"
            >
              <FiPhone size={24} className="transform rotate-135" />
            </button>
          </>
        ) : isCallIncoming ? (
          <>
            <button
              onClick={answerCall}
              className="p-4 rounded-full bg-green-600 hover:bg-green-700"
            >
              <FiPhone size={24} />
            </button>
            <button
              onClick={endCall}
              className="p-4 rounded-full bg-red-600 hover:bg-red-700"
            >
              <FiPhone size={24} className="transform rotate-135" />
            </button>
          </>
        ) : (
          <button
            onClick={() => navigate(-1)}
            className="p-4 rounded-full bg-gray-700 hover:bg-gray-600"
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
};

export default CallPage;