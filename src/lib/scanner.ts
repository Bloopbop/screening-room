import { toIsbn13 } from './isbn';

/** Whether this phone can read barcodes itself (Chrome on Android can). */
export async function canScan(): Promise<boolean> {
  if (typeof BarcodeDetector === 'undefined' || !navigator.mediaDevices?.getUserMedia) return false;
  try {
    return (await BarcodeDetector.getSupportedFormats()).includes('ean_13');
  } catch {
    return false;
  }
}

/** What the reader has made of the camera so far, for the screen to explain. */
export interface ScanProgress {
  /** Frames handed to the barcode reader. */
  frames: number;
  /** Frames in a row the reader failed on, and its last error. */
  failures: number;
  error: string;
  /** The last barcode read that isn't a book's ISBN, such as a shop's own code. */
  other: string;
}

/**
 * Opens the back camera into the video element and watches for a book's
 * barcode: an EAN-13 starting 978 or 979 (the price add-on is ignored).
 * Reports progress after each frame, so a reader that fails on every frame
 * shows up instead of looking like one that hasn't found anything yet.
 * Returns a function that stops the camera.
 */
export async function startScanner(
  video: HTMLVideoElement,
  onIsbn: (isbn: string) => void,
  onProgress?: (progress: ScanProgress) => void,
): Promise<() => void> {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
    audio: false,
  });
  video.srcObject = stream;
  video.setAttribute('playsinline', '');
  video.muted = true;
  await video.play();
  const detector = new BarcodeDetector({ formats: ['ean_13'] });
  let stopped = false;
  let timer = 0;
  const progress: ScanProgress = { frames: 0, failures: 0, error: '', other: '' };
  const stop = () => {
    stopped = true;
    clearTimeout(timer);
    for (const track of stream.getTracks()) track.stop();
    video.srcObject = null;
  };
  /** Reads one frame: a book's ISBN if it shows one; other barcodes and failures are counted. */
  const read = async (): Promise<string | null> => {
    try {
      const codes = await detector.detect(video);
      progress.failures = 0;
      for (const code of codes) {
        const isbn = toIsbn13(code.rawValue);
        if (isbn) return isbn;
        progress.other = code.rawValue;
      }
    } catch (error) {
      // A frame that couldn't be read; try the next, but count them.
      progress.failures++;
      progress.error = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    }
    return null;
  };
  const look = async () => {
    if (stopped) return;
    if (video.readyState >= 2) {
      progress.frames++;
      const isbn = await read();
      if (stopped) return;
      if (isbn) {
        stop();
        onIsbn(isbn);
        return;
      }
      onProgress?.({ ...progress });
    }
    timer = window.setTimeout(look, 200);
  };
  void look();
  return stop;
}
