from moviepy import (
    VideoFileClip, AudioFileClip, ImageClip, TextClip, 
    ColorClip, CompositeVideoClip, concatenate_videoclips
)
import moviepy.video.fx as fx
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import tempfile
import os

class VideoGenerator:
    def __init__(self):
        self.default_style = {
            'width': 1920,
            'height': 1080,
            'fps': 30,
            'background_color': (0, 0, 0),
            'text_color': (255, 255, 255),
            'highlight_color': (255, 255, 0),
            'font_size': 48,
            'font_family': '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
            'text_position': 'center',
            'animation_style': 'fade',
            'background_type': 'solid'  # solid, gradient, image
        }
    
    def _normalize_color(self, color):
        """Convert color to tuple format if it's a list"""
        if isinstance(color, list):
            return tuple(color)
        return color
    
    def create_lyric_video(self, audio_path, synced_lyrics, output_path, style_options=None):
        """Create a lyric video with synchronized text"""
        try:
            # Merge default style with user options
            style = {**self.default_style, **(style_options or {})}
            
            # Normalize colors to tuples
            style['background_color'] = self._normalize_color(style['background_color'])
            style['text_color'] = self._normalize_color(style['text_color'])
            style['highlight_color'] = self._normalize_color(style['highlight_color'])
            
            # Load audio
            audio_clip = AudioFileClip(audio_path)
            duration = audio_clip.duration
            
            # Create background
            background_clip = self._create_background(duration, style)
            
            # Create text clips for each lyric line
            text_clips = []
            
            for line_data in synced_lyrics:
                # Create line clip
                line_clip = self._create_line_clip(line_data, style)
                text_clips.append(line_clip)
                
                # Create word-by-word clips if animation style requires it
                if style.get('animation_style') == 'word_by_word':
                    word_clips = self._create_word_clips(line_data, style)
                    text_clips.extend(word_clips)
            
            # Composite all clips
            if text_clips:
                video_clip = CompositeVideoClip([background_clip] + text_clips)
            else:
                video_clip = background_clip
            
            # Add audio
            final_clip = video_clip.with_audio(audio_clip)
            
            # Write video file
            final_clip.write_videofile(
                output_path,
                fps=style['fps'],
                codec='libx264',
                audio_codec='aac',
                temp_audiofile='temp-audio.m4a',
                remove_temp=True
            )
            
            # Clean up
            audio_clip.close()
            video_clip.close()
            final_clip.close()
            
            return output_path
            
        except Exception as e:
            raise Exception(f"Error creating video: {str(e)}")
    
    def _create_background(self, duration, style):
        """Create background clip"""
        width, height = style['width'], style['height']
        
        if style['background_type'] == 'gradient':
            # Create gradient background
            background = self._create_gradient_background(width, height, style)
        elif style['background_type'] == 'image' and style.get('background_image'):
            # Use custom background image
            background = ImageClip(style['background_image']).resize((width, height))
        else:
            # Solid color background
            background = ColorClip(
                size=(width, height),
                color=style['background_color'],
                duration=duration
            )
        
        return background.with_duration(duration)
    
    def _create_gradient_background(self, width, height, style):
        """Create a gradient background"""
        # Create gradient image
        gradient_colors = style.get('gradient_colors', [(0, 0, 0), (50, 50, 100)])
        
        # Create PIL image with gradient
        img = Image.new('RGB', (width, height))
        draw = ImageDraw.Draw(img)
        
        # Simple vertical gradient
        for y in range(height):
            ratio = y / height
            r = int(gradient_colors[0][0] * (1 - ratio) + gradient_colors[1][0] * ratio)
            g = int(gradient_colors[0][1] * (1 - ratio) + gradient_colors[1][1] * ratio)
            b = int(gradient_colors[0][2] * (1 - ratio) + gradient_colors[1][2] * ratio)
            
            draw.line([(0, y), (width, y)], fill=(r, g, b))
        
        # Save to temporary file
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.png')
        img.save(temp_file.name)
        
        return ImageClip(temp_file.name)
    
    def _create_line_clip(self, line_data, style):
        """Create a text clip for a lyric line"""
        text = line_data['text']
        start_time = line_data['start_time']
        end_time = line_data['end_time']
        duration = end_time - start_time
        
        # Create text clip
        text_clip = TextClip(
            text=text,
            font_size=style['font_size'],
            color=style['text_color'],
            font=style.get('font_family', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'),
            method='caption' if len(text) > 50 else 'label'
        )
        
        # Position text
        if style['text_position'] == 'center':
            text_clip = text_clip.with_position('center')
        elif style['text_position'] == 'bottom':
            text_clip = text_clip.with_position(('center', 'bottom'))
        elif style['text_position'] == 'top':
            text_clip = text_clip.with_position(('center', 'top'))
        
        # Set timing
        text_clip = text_clip.with_start(start_time).with_duration(duration)
        
        # Apply animation
        if style['animation_style'] == 'fade':
            text_clip = text_clip.with_effects([fx.FadeIn(0.3), fx.FadeOut(0.3)])
        elif style['animation_style'] == 'slide':
            text_clip = text_clip.with_position(lambda t: ('center', 'center'))
        
        return text_clip
    
    def _create_word_clips(self, line_data, style):
        """Create individual word clips for word-by-word animation"""
        word_clips = []
        
        for word_data in line_data['words']:
            word = word_data['word']
            start_time = word_data['start_time']
            end_time = word_data['end_time']
            duration = end_time - start_time
            
            # Create word clip with highlight color
            word_clip = TextClip(
                text=word,
                font_size=style['font_size'],
                color=style['highlight_color'],
                font=style.get('font_family', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')
            )
            
            # Position (this would need more sophisticated positioning logic)
            word_clip = word_clip.with_position('center')
            word_clip = word_clip.with_start(start_time).with_duration(duration)
            
            # Add highlight effect
            word_clip = word_clip.with_effects([fx.FadeIn(0.1), fx.FadeOut(0.1)])
            
            word_clips.append(word_clip)
        
        return word_clips
    
    def create_karaoke_style(self, audio_path, synced_lyrics, output_path, style_options=None):
        """Create karaoke-style video with word highlighting"""
        try:
            style = {**self.default_style, **(style_options or {})}
            style['animation_style'] = 'karaoke'
            
            # Load audio
            audio_clip = AudioFileClip(audio_path)
            duration = audio_clip.duration
            
            # Create background
            background_clip = self._create_background(duration, style)
            
            # Create karaoke text clips
            text_clips = []
            
            for line_data in synced_lyrics:
                # Create base line (unhighlighted)
                base_clip = self._create_line_clip(line_data, {
                    **style,
                    'text_color': (128, 128, 128)  # Gray for unhighlighted
                })
                text_clips.append(base_clip)
                
                # Create highlighted word clips
                for word_data in line_data['words']:
                    highlighted_word = self._create_highlighted_word_clip(
                        word_data, line_data, style
                    )
                    text_clips.append(highlighted_word)
            
            # Composite all clips
            video_clip = CompositeVideoClip([background_clip] + text_clips)
            final_clip = video_clip.with_audio(audio_clip)
            
            # Write video
            final_clip.write_videofile(
                output_path,
                fps=style['fps'],
                codec='libx264',
                audio_codec='aac'
            )
            
            # Clean up
            audio_clip.close()
            video_clip.close()
            final_clip.close()
            
            return output_path
            
        except Exception as e:
            raise Exception(f"Error creating karaoke video: {str(e)}")
    
    def _create_highlighted_word_clip(self, word_data, line_data, style):
        """Create a highlighted word clip for karaoke effect"""
        word = word_data['word']
        start_time = word_data['start_time']
        end_time = word_data['end_time']
        duration = end_time - start_time
        
        # Create highlighted word clip
        word_clip = TextClip(
            text=word,
            font_size=style['font_size'],
            color=style['highlight_color'],
            font=style.get('font_family', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')
        )
        
        # Position word in context of the line (simplified positioning)
        word_clip = word_clip.with_position('center')
        word_clip = word_clip.with_start(start_time).with_duration(duration)
        
        return word_clip
    
    def add_visualizer(self, audio_path, video_path, output_path):
        """Add audio visualizer to existing video"""
        try:
            # This would require more complex audio analysis and visualization
            # For now, return the original video
            return video_path
        except Exception as e:
            raise Exception(f"Error adding visualizer: {str(e)}")