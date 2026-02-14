import math
import os
from typing import Tuple

import speech_recognition as sr
from pydub import AudioSegment


def transcribe_audio_file(
    audio_path: str,
    language: str = "en-IN",
    chunk_length_ms: int = 20_000,
) -> Tuple[str, int]:
    """
    Transcribe an audio file using chunked Google Speech Recognition.
    Returns (transcript, chunks_processed).
    """
    sound = AudioSegment.from_file(audio_path)
    num_chunks = math.ceil(len(sound) / chunk_length_ms)
    recognizer = sr.Recognizer()
    full_text = []
    chunks_done = 0

    for i in range(num_chunks):
        start = i * chunk_length_ms
        end = min((i + 1) * chunk_length_ms, len(sound))
        chunk = sound[start:end]
        chunk_file = f"{audio_path}.chunk_{i}.wav"
        try:
            chunk.export(chunk_file, format="wav")
            with sr.AudioFile(chunk_file) as source:
                audio_data = recognizer.record(source)
            text = recognizer.recognize_google(audio_data, language=language)
            full_text.append(text)
            chunks_done += 1
        except sr.UnknownValueError:
            full_text.append("")
            chunks_done += 1
        finally:
            try:
                os.remove(chunk_file)
            except OSError:
                pass

    final_transcript = " ".join(t for t in full_text if t).strip()
    return final_transcript, chunks_done
