/** Records the canvas and the sound while a replay runs, and hands the film to the person. Nothing leaves the device by itself. */
const kinds = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm']
const kind = (): string => (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream ? '' : kinds.find((k) => MediaRecorder.isTypeSupported(k)) ?? '')
export const canFilm = (): boolean => !!kind()
/** Starts filming. The returned function ends it: `true` keeps the film, `false` throws it away. */
export function film(canvas: HTMLCanvasElement, sound: MediaStream | null): (keep: boolean) => Promise<File | null> {
  const type = kind(), stream = canvas.captureStream(60), parts: Blob[] = []
  sound?.getAudioTracks().forEach((t) => stream.addTrack(t))
  const tape = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8e6 })
  tape.ondataavailable = (e) => { if (e.data.size) parts.push(e.data) }
  tape.start()
  return (keep) => new Promise((ok) => {
    tape.onstop = () => { stream.getVideoTracks().forEach((t) => t.stop()); ok(keep && parts.length ? new File(parts, 'stick-rush.' + (type.includes('mp4') ? 'mp4' : 'webm'), { type: type.split(';')[0]! }) : null) }
    if (tape.state === 'inactive') tape.onstop(new Event('stop')); else tape.stop()
  })
}
/** Sharing where the system offers it, otherwise a download. */
export async function give(file: File): Promise<void> {
  if (navigator.canShare?.({ files: [file] })) try { await navigator.share({ files: [file] }); return } catch (e) { if ((e as Error).name === 'AbortError') return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000)
}
