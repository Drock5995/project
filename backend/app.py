from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os
import json
import tempfile
import shutil
from werkzeug.utils import secure_filename
from audio_processor import AudioProcessor
from video_generator import VideoGenerator
from lyric_synchronizer import LyricSynchronizer

app = Flask(__name__)
CORS(app, origins=["*"])

# Configuration
UPLOAD_FOLDER = 'uploads'
OUTPUT_FOLDER = 'outputs'
ALLOWED_EXTENSIONS = {'mp3', 'wav', 'flac', 'm4a', 'aac'}

# Create directories
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'Lyric Video Maker API is running'})

@app.route('/api/upload-audio', methods=['POST'])
def upload_audio():
    try:
        if 'audio' not in request.files:
            return jsonify({'error': 'No audio file provided'}), 400
        
        file = request.files['audio']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            filepath = os.path.join(UPLOAD_FOLDER, filename)
            file.save(filepath)
            
            # Process audio to get basic info
            processor = AudioProcessor()
            audio_info = processor.analyze_audio(filepath)
            
            return jsonify({
                'success': True,
                'filename': filename,
                'duration': audio_info['duration'],
                'sample_rate': audio_info['sample_rate'],
                'beats': audio_info['beats']
            })
        else:
            return jsonify({'error': 'Invalid file type'}), 400
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/sync-lyrics', methods=['POST'])
def sync_lyrics():
    try:
        data = request.get_json()
        filename = data.get('filename')
        lyrics = data.get('lyrics')
        sync_method = data.get('sync_method', 'auto')
        
        if not filename or not lyrics:
            return jsonify({'error': 'Missing filename or lyrics'}), 400
        
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        if not os.path.exists(filepath):
            return jsonify({'error': 'Audio file not found'}), 404
        
        synchronizer = LyricSynchronizer()
        
        if sync_method == 'auto':
            synced_lyrics = synchronizer.auto_sync_lyrics(filepath, lyrics)
        else:
            # Manual timing provided
            manual_timings = data.get('timings', [])
            synced_lyrics = synchronizer.manual_sync_lyrics(lyrics, manual_timings)
        
        return jsonify({
            'success': True,
            'synced_lyrics': synced_lyrics
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/generate-video', methods=['POST'])
def generate_video():
    try:
        data = request.get_json()
        filename = data.get('filename')
        synced_lyrics = data.get('synced_lyrics')
        style_options = data.get('style_options', {})
        
        if not filename or not synced_lyrics:
            return jsonify({'error': 'Missing required data'}), 400
        
        audio_path = os.path.join(UPLOAD_FOLDER, filename)
        if not os.path.exists(audio_path):
            return jsonify({'error': 'Audio file not found'}), 404
        
        # Generate video
        generator = VideoGenerator()
        output_filename = f"lyric_video_{filename.rsplit('.', 1)[0]}.mp4"
        output_path = os.path.join(OUTPUT_FOLDER, output_filename)
        
        generator.create_lyric_video(
            audio_path=audio_path,
            synced_lyrics=synced_lyrics,
            output_path=output_path,
            style_options=style_options
        )
        
        return jsonify({
            'success': True,
            'video_filename': output_filename,
            'download_url': f'/api/download/{output_filename}'
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/download/<filename>')
def download_file(filename):
    try:
        filepath = os.path.join(OUTPUT_FOLDER, filename)
        if os.path.exists(filepath):
            return send_file(filepath, as_attachment=True)
        else:
            return jsonify({'error': 'File not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/preview/<filename>')
def preview_video(filename):
    try:
        filepath = os.path.join(OUTPUT_FOLDER, filename)
        if os.path.exists(filepath):
            return send_file(filepath)
        else:
            return jsonify({'error': 'File not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8003, debug=False)