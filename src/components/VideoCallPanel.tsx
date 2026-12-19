import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Mic, MicOff, PhoneOff, Video, Image as ImageIcon, Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from './SafeImage';
import { ASSETS } from '../data/sampleData';

export const VideoCallPanel: React.FC<{ role: 'farmer' | 'buyer' }> = ({ role }) => {
  const { calls, updateCallStatus, requestVideoCall, currentUser } = useApp();
  const [inCall, setInCall] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharedPhoto, setSharedPhoto] = useState<string | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [cropName, setCropName] = useState('Tomato (45 Qtl Lot)');
  const [scheduledTime, setScheduledTime] = useState('2026-12-20 11:00 AM');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    return () => stopStream();
  }, []);

  const startLocalPreview = async () => {
    setMediaError(null);
    setInCall(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMediaError('Camera/Microphone API is not available in this browser environment.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setMediaError(
        'Camera or microphone permission was denied. You can still share crop photos below.'
      );
    }
  };

  const toggleMic = () => {
    const next = !micOn;
    setMicOn(next);
    streamRef.current?.getAudioTracks().forEach((t) => (t.enabled = next));
  };

  const toggleCam = () => {
    const next = !camOn;
    setCamOn(next);
    streamRef.current?.getVideoTracks().forEach((t) => (t.enabled = next));
  };

  const endCall = () => {
    stopStream();
    setInCall(false);
    setMediaError(null);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setSharedPhoto(String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#FDF4E3] border border-[#E9A23B]/45 rounded-xl p-4 text-sm text-[#6B440B]">
        <span className="font-semibold">WebRTC Configuration Note:</span> Local camera, microphone,
        and crop photo sharing work directly in your browser. Connecting two remote users across the
        internet requires configuring a signaling service (Cloud Firestore signaling collection +
        STUN/TURN server or managed WebRTC provider like LiveKit/Agora).
      </div>

      {inCall ? (
        <div className="bg-[#103824] rounded-xl overflow-hidden text-white">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
            <div className="relative bg-black/50 rounded-lg aspect-video overflow-hidden flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${camOn ? '' : 'hidden'}`}
              />
              {!camOn && <span className="text-sm text-white/70">Camera turned off</span>}
              <span className="absolute bottom-2 left-2 bg-black/60 text-xs px-2.5 py-1 rounded">
                You ({currentUser?.fullName || role})
              </span>
            </div>

            <div className="relative bg-black/35 rounded-lg aspect-video overflow-hidden flex items-center justify-center">
              {sharedPhoto ? (
                <img src={sharedPhoto} alt="Shared crop photo" className="w-full h-full object-contain" />
              ) : (
                <div className="text-center px-6">
                  <Video className="w-10 h-10 mx-auto mb-2 text-white/50" />
                  <p className="text-sm text-white/80">
                    Waiting for remote participant video (requires signaling/TURN setup).
                  </p>
                </div>
              )}
            </div>
          </div>

          {mediaError && (
            <p className="px-4 pb-2 text-xs text-[#E9A23B]">{mediaError}</p>
          )}

          <div className="px-4 py-4 bg-black/30 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={toggleMic}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium inline-flex items-center gap-2 cursor-pointer ${
                micOn ? 'bg-white/15 hover:bg-white/25' : 'bg-red-600'
              }`}
            >
              {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              {micOn ? 'Mute' : 'Unmute'}
            </button>
            <button
              onClick={toggleCam}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium inline-flex items-center gap-2 cursor-pointer ${
                camOn ? 'bg-white/15 hover:bg-white/25' : 'bg-red-600'
              }`}
            >
              {camOn ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
              {camOn ? 'Camera On' : 'Camera Off'}
            </button>
            <label className="px-4 py-2.5 rounded-lg text-sm font-medium bg-[#6EAA45] hover:bg-[#5B9138] inline-flex items-center gap-2 cursor-pointer">
              <ImageIcon className="w-4 h-4" /> Share Crop Photo
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
            <button
              onClick={endCall}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-red-600 hover:bg-red-700 inline-flex items-center gap-2 cursor-pointer"
            >
              <PhoneOff className="w-4 h-4" /> End Call
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-[#174D32]/12 p-6 space-y-4">
            <h3 className="text-lg font-semibold text-[#174D32]">
              Request Crop Inspection Call
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#526358] mb-1">Crop Lot</label>
                <input
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526358] mb-1">Preferred Time</label>
                <input
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                />
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() =>
                    requestVideoCall({
                      farmerId: 'farmer-1',
                      farmerName: 'Ramesh Reddy',
                      buyerId: 'buyer-1',
                      buyerName: 'Anil Kumar Sharma',
                      cropName,
                      scheduledTime,
                      purpose: 'Inspect harvest freshness and crate grading before agreement',
                    })
                  }
                  className="px-4 py-2.5 rounded-lg bg-[#174D32] text-white text-sm font-semibold hover:bg-[#103824] cursor-pointer"
                >
                  Send Call Request
                </button>
                <button
                  onClick={() => void startLocalPreview()}
                  className="px-4 py-2.5 rounded-lg border border-[#174D32]/25 text-[#174D32] text-sm font-semibold hover:bg-[#F5F4EC] cursor-pointer"
                >
                  Test Camera & Mic
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#174D32]/12 p-6 space-y-4">
            <h3 className="text-lg font-semibold text-[#174D32]">Inspection Sample View</h3>
            <SafeImage
              src={ASSETS.freshHarvest}
              alt="Sample crop inspection crates"
              className="w-full h-44 object-cover rounded-lg"
            />
            <p className="text-xs text-[#526358]">
              Farmers can show live produce crates, moisture checks, and grading directly during the
              call before buyers submit advance agreements.
            </p>
          </div>
        </div>
      )}

      {/* Existing call requests */}
      <div className="bg-white rounded-xl border border-[#174D32]/12 overflow-hidden">
        <div className="px-5 py-4 border-b border-[#174D32]/10">
          <h3 className="text-base font-semibold text-[#174D32]">Scheduled Video Call Requests</h3>
        </div>
        <div className="divide-y divide-[#174D32]/10">
          {calls.map((c) => (
            <div key={c.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-semibold text-[#17281E] text-sm">{c.cropName}</div>
                <div className="text-xs text-[#526358] mt-1">
                  {role === 'farmer' ? `Buyer: ${c.buyerName}` : `Farmer: ${c.farmerName}`} ·{' '}
                  {c.scheduledTime} · Status: {c.status}
                </div>
                <p className="text-xs text-[#526358] mt-1">{c.purpose}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {c.status === 'requested' && (
                  <>
                    <button
                      onClick={() => updateCallStatus(c.id, 'accepted')}
                      className="px-3 py-2 text-xs font-semibold rounded-lg bg-[#6EAA45] text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Accept
                    </button>
                    <button
                      onClick={() => updateCallStatus(c.id, 'rejected')}
                      className="px-3 py-2 text-xs font-medium rounded-lg border border-[#174D32]/20 text-[#526358] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </>
                )}
                {c.status === 'accepted' && (
                  <button
                    onClick={() => void startLocalPreview()}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#174D32] text-white cursor-pointer"
                  >
                    Join Preview Call
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
