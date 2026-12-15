export function speak(text: string): boolean {
  if (typeof window === "undefined" || !window.speechSynthesis) return false;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.92;
  const voices = window.speechSynthesis.getVoices();
  const voice =
    voices.find((item) => item.lang === "en-US") ?? voices.find((item) => item.lang.startsWith("en"));
  if (voice) utterance.voice = voice;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return true;
}
