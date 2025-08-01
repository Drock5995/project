import librosa
import numpy as np
from pydub import AudioSegment
import tempfile
import os

class AudioProcessor:
    def __init__(self):
        pass
    
    def analyze_audio(self, audio_path):
        """Analyze audio file and extract useful information"""
        try:
            # Load audio with librosa
            y, sr = librosa.load(audio_path)
            
            # Get duration
            duration = librosa.get_duration(y=y, sr=sr)
            
            # Detect beats
            tempo, beats = librosa.beat.beat_track(y=y, sr=sr)
            beat_times = librosa.beat.beat_track(y=y, sr=sr, units='time')[1]
            
            # Get onset times (useful for lyric timing)
            onset_frames = librosa.onset.onset_detect(y=y, sr=sr)
            onset_times = librosa.onset.onset_detect(y=y, sr=sr, units='time')
            
            # Analyze spectral features for better synchronization
            spectral_centroids = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
            
            return {
                'duration': float(duration),
                'sample_rate': int(sr),
                'tempo': float(tempo),
                'beats': beat_times.tolist(),
                'onsets': onset_times.tolist(),
                'spectral_centroids': spectral_centroids.tolist()
            }
            
        except Exception as e:
            raise Exception(f"Error analyzing audio: {str(e)}")
    
    def convert_audio_format(self, input_path, output_path, format='wav'):
        """Convert audio to specified format"""
        try:
            audio = AudioSegment.from_file(input_path)
            audio.export(output_path, format=format)
            return output_path
        except Exception as e:
            raise Exception(f"Error converting audio: {str(e)}")
    
    def normalize_audio(self, audio_path):
        """Normalize audio levels"""
        try:
            audio = AudioSegment.from_file(audio_path)
            normalized_audio = audio.normalize()
            
            # Create temporary file
            temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.wav')
            normalized_audio.export(temp_file.name, format='wav')
            
            return temp_file.name
        except Exception as e:
            raise Exception(f"Error normalizing audio: {str(e)}")
    
    def detect_silence(self, audio_path, silence_thresh=-40):
        """Detect silent parts in audio"""
        try:
            audio = AudioSegment.from_file(audio_path)
            
            # Detect silence
            silence_ranges = []
            chunk_size = 100  # ms
            
            for i in range(0, len(audio), chunk_size):
                chunk = audio[i:i + chunk_size]
                if chunk.dBFS < silence_thresh:
                    silence_ranges.append((i / 1000.0, (i + chunk_size) / 1000.0))
            
            return silence_ranges
        except Exception as e:
            raise Exception(f"Error detecting silence: {str(e)}")
    
    def get_audio_segments(self, audio_path, segment_duration=5.0):
        """Split audio into segments for analysis"""
        try:
            y, sr = librosa.load(audio_path)
            duration = librosa.get_duration(y=y, sr=sr)
            
            segments = []
            current_time = 0
            
            while current_time < duration:
                end_time = min(current_time + segment_duration, duration)
                
                start_sample = int(current_time * sr)
                end_sample = int(end_time * sr)
                
                segment = y[start_sample:end_sample]
                
                # Analyze segment
                segment_tempo, _ = librosa.beat.beat_track(y=segment, sr=sr)
                segment_energy = np.mean(librosa.feature.rms(y=segment)[0])
                
                segments.append({
                    'start_time': current_time,
                    'end_time': end_time,
                    'tempo': float(segment_tempo),
                    'energy': float(segment_energy)
                })
                
                current_time = end_time
            
            return segments
        except Exception as e:
            raise Exception(f"Error segmenting audio: {str(e)}")