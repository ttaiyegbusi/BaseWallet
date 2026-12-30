import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/** The parts used here of a browser feature TypeScript doesn't know yet. */
interface Recognition {
  lang: string;
  onresult: (event: {
    results: ArrayLike<ArrayLike<{ transcript: string }>>;
  }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
  start: () => void;
  abort: () => void;
  stop: () => void;
}
type RecognitionClass = new () => Recognition;

function findRecognition(): RecognitionClass | undefined {
  const browser = window as unknown as Record<
    string,
    RecognitionClass | undefined
  >;
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

const neverChanges = () => () => {};

/** Turns speech into text, where the browser can. */
export function useDictation(onText: (text: string) => void) {
  const canListen = useSyncExternalStore(
    neverChanges,
    () => findRecognition() !== undefined,
    () => false,
  );
  const [isListening, setIsListening] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const recognitionRef = useRef<Recognition | null>(null);

  useEffect(() => () => recognitionRef.current?.abort(), []);

  function toggle() {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }
    const Recognition = findRecognition();
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.lang = "en-NG";
    recognition.onresult = ({ results }) =>
      onText(
        Array.from(results, (result) => result[0].transcript)
          .join(" ")
          .trim(),
      );
    recognition.onerror = ({ error }) => {
      if (error === "aborted") return;
      setProblem(
        error === "not-allowed"
          ? "Your browser is blocking the microphone. Allow it, then try again."
          : "I couldn't hear anything. Try again, or type instead.",
      );
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    setProblem(null);
    setIsListening(true);
    recognition.start();
  }

  return { canListen, isListening, problem, toggle };
}
