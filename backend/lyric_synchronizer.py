import re
import numpy as np
from audio_processor import AudioProcessor

class LyricSynchronizer:
    def __init__(self):
        self.audio_processor = AudioProcessor()
    
    def parse_lyrics(self, lyrics_text):
        """Parse lyrics text into lines and words"""
        # Handle both string and list inputs
        if isinstance(lyrics_text, list):
            lines = [line.strip() for line in lyrics_text if line.strip()]
        else:
            lines = [line.strip() for line in lyrics_text.split('\n') if line.strip()]
        
        parsed_lyrics = []
        for i, line in enumerate(lines):
            words = line.split()
            parsed_lyrics.append({
                'line_number': i,
                'text': line,
                'words': words,
                'word_count': len(words)
            })
        
        return parsed_lyrics
    
    def auto_sync_lyrics(self, audio_path, lyrics_text):
        """Automatically synchronize lyrics with audio using beat detection"""
        try:
            # Parse lyrics
            parsed_lyrics = self.parse_lyrics(lyrics_text)
            
            # Analyze audio
            audio_info = self.audio_processor.analyze_audio(audio_path)
            beats = audio_info['beats']
            onsets = audio_info['onsets']
            duration = audio_info['duration']
            
            # Calculate timing for each line
            synced_lyrics = []
            total_lines = len(parsed_lyrics)
            
            if total_lines == 0:
                return synced_lyrics
            
            # Use a combination of beats and even distribution
            available_time = duration * 0.9  # Leave some buffer at the end
            
            # Method 1: Even distribution with beat alignment
            if len(beats) > total_lines:
                # Use beats for timing
                beat_indices = np.linspace(0, len(beats) - 1, total_lines, dtype=int)
                line_times = [beats[i] for i in beat_indices]
            else:
                # Even distribution
                line_times = np.linspace(0, available_time, total_lines)
            
            for i, lyric_line in enumerate(parsed_lyrics):
                start_time = float(line_times[i])
                
                # Calculate end time (start of next line or estimated duration)
                if i < total_lines - 1:
                    end_time = float(line_times[i + 1])
                else:
                    # Last line - estimate duration based on word count
                    avg_word_duration = 0.5  # seconds per word
                    estimated_duration = lyric_line['word_count'] * avg_word_duration
                    end_time = min(start_time + estimated_duration, duration)
                
                # Synchronize words within the line
                word_timings = self._sync_words_in_line(
                    lyric_line['words'], 
                    start_time, 
                    end_time,
                    onsets
                )
                
                synced_lyrics.append({
                    'line_number': i,
                    'text': lyric_line['text'],
                    'start_time': start_time,
                    'end_time': end_time,
                    'words': word_timings
                })
            
            return synced_lyrics
            
        except Exception as e:
            raise Exception(f"Error in auto sync: {str(e)}")
    
    def _sync_words_in_line(self, words, line_start, line_end, onsets):
        """Synchronize individual words within a line"""
        if not words:
            return []
        
        line_duration = line_end - line_start
        word_timings = []
        
        # Find onsets within the line timeframe
        line_onsets = [onset for onset in onsets if line_start <= onset <= line_end]
        
        if len(line_onsets) >= len(words):
            # Use onsets for word timing
            for i, word in enumerate(words):
                if i < len(line_onsets):
                    start_time = line_onsets[i]
                    end_time = line_onsets[i + 1] if i + 1 < len(line_onsets) else line_end
                else:
                    # Fallback to even distribution for remaining words
                    remaining_time = line_end - line_onsets[-1]
                    remaining_words = len(words) - len(line_onsets)
                    word_duration = remaining_time / remaining_words if remaining_words > 0 else 0.5
                    start_time = line_onsets[-1] + (i - len(line_onsets) + 1) * word_duration
                    end_time = start_time + word_duration
                
                word_timings.append({
                    'word': word,
                    'start_time': float(start_time),
                    'end_time': float(min(end_time, line_end))
                })
        else:
            # Even distribution of words
            word_duration = line_duration / len(words)
            for i, word in enumerate(words):
                start_time = line_start + i * word_duration
                end_time = start_time + word_duration
                
                word_timings.append({
                    'word': word,
                    'start_time': float(start_time),
                    'end_time': float(min(end_time, line_end))
                })
        
        return word_timings
    
    def manual_sync_lyrics(self, lyrics_text, manual_timings):
        """Synchronize lyrics using manually provided timings"""
        try:
            parsed_lyrics = self.parse_lyrics(lyrics_text)
            synced_lyrics = []
            
            for i, lyric_line in enumerate(parsed_lyrics):
                if i < len(manual_timings):
                    timing = manual_timings[i]
                    start_time = timing.get('start_time', 0)
                    end_time = timing.get('end_time', start_time + 3)  # Default 3 seconds
                    
                    # Distribute words evenly within the line
                    words = lyric_line['words']
                    line_duration = end_time - start_time
                    word_duration = line_duration / len(words) if words else 0
                    
                    word_timings = []
                    for j, word in enumerate(words):
                        word_start = start_time + j * word_duration
                        word_end = word_start + word_duration
                        
                        word_timings.append({
                            'word': word,
                            'start_time': float(word_start),
                            'end_time': float(word_end)
                        })
                    
                    synced_lyrics.append({
                        'line_number': i,
                        'text': lyric_line['text'],
                        'start_time': float(start_time),
                        'end_time': float(end_time),
                        'words': word_timings
                    })
            
            return synced_lyrics
            
        except Exception as e:
            raise Exception(f"Error in manual sync: {str(e)}")
    
    def adjust_timing(self, synced_lyrics, adjustment_factor=1.0):
        """Adjust timing of synchronized lyrics"""
        adjusted_lyrics = []
        
        for line in synced_lyrics:
            adjusted_line = line.copy()
            adjusted_line['start_time'] *= adjustment_factor
            adjusted_line['end_time'] *= adjustment_factor
            
            adjusted_words = []
            for word in line['words']:
                adjusted_word = word.copy()
                adjusted_word['start_time'] *= adjustment_factor
                adjusted_word['end_time'] *= adjustment_factor
                adjusted_words.append(adjusted_word)
            
            adjusted_line['words'] = adjusted_words
            adjusted_lyrics.append(adjusted_line)
        
        return adjusted_lyrics
    
    def export_srt(self, synced_lyrics, output_path):
        """Export synchronized lyrics as SRT subtitle file"""
        try:
            with open(output_path, 'w', encoding='utf-8') as f:
                for i, line in enumerate(synced_lyrics):
                    start_time = self._seconds_to_srt_time(line['start_time'])
                    end_time = self._seconds_to_srt_time(line['end_time'])
                    
                    f.write(f"{i + 1}\n")
                    f.write(f"{start_time} --> {end_time}\n")
                    f.write(f"{line['text']}\n\n")
            
            return output_path
        except Exception as e:
            raise Exception(f"Error exporting SRT: {str(e)}")
    
    def _seconds_to_srt_time(self, seconds):
        """Convert seconds to SRT time format"""
        hours = int(seconds // 3600)
        minutes = int((seconds % 3600) // 60)
        secs = int(seconds % 60)
        millisecs = int((seconds % 1) * 1000)
        
        return f"{hours:02d}:{minutes:02d}:{secs:02d},{millisecs:03d}"