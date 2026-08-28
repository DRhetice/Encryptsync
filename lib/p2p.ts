export interface P2PSignal {
  type: 'offer' | 'answer';
  sdp: string;
}

export function createPeerConnection(): RTCPeerConnection {
  return new RTCPeerConnection({
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
  });
}

export async function createOffer(pc: RTCPeerConnection): Promise<P2PSignal> {
  const channel = pc.createDataChannel('cryptosync');
  channel.binaryType = 'arraybuffer';

  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);

  await new Promise<void>((resolve) => {
    if (pc.iceGatheringState === 'complete') { resolve(); return; }
    pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') resolve(); };
    setTimeout(resolve, 3000);
  });

  return { type: 'offer', sdp: JSON.stringify(pc.localDescription) };
}

export async function createAnswer(pc: RTCPeerConnection, offer: P2PSignal): Promise<P2PSignal> {
  await pc.setRemoteDescription(JSON.parse(offer.sdp));

  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);

  await new Promise<void>((resolve) => {
    if (pc.iceGatheringState === 'complete') { resolve(); return; }
    pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') resolve(); };
    setTimeout(resolve, 3000);
  });

  return { type: 'answer', sdp: JSON.stringify(pc.localDescription) };
}

export async function acceptAnswer(pc: RTCPeerConnection, answer: P2PSignal): Promise<void> {
  await pc.setRemoteDescription(JSON.parse(answer.sdp));
}

export function signalFromString(raw: string): P2PSignal {
  const parsed = JSON.parse(raw);
  if (parsed.type !== 'offer' && parsed.type !== 'answer') throw new Error('Type de signal invalide');
  if (!parsed.sdp) throw new Error('SDP manquant');
  return parsed as P2PSignal;
}
