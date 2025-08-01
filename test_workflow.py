#!/usr/bin/env python3
"""
Test script to verify the complete lyric video generation workflow
"""

import requests
import json
import os
import time

BASE_URL = "http://localhost:8003"

def test_health():
    """Test health endpoint"""
    print("Testing health endpoint...")
    response = requests.get(f"{BASE_URL}/api/health")
    print(f"Health check: {response.status_code} - {response.json()}")
    return response.status_code == 200

def test_audio_upload():
    """Test audio upload"""
    print("\nTesting audio upload...")
    
    # Use the existing test audio file
    audio_file = "/workspace/project/test_audio.wav"
    
    with open(audio_file, 'rb') as f:
        files = {'audio': f}
        response = requests.post(f"{BASE_URL}/api/upload-audio", files=files)
    
    print(f"Audio upload: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        return data.get('filename')
    else:
        print(f"Error: {response.text}")
        return None

def test_lyric_sync(filename):
    """Test lyric synchronization"""
    print(f"\nTesting lyric sync for {filename}...")
    
    payload = {
        "filename": filename,
        "lyrics": ["Hello world", "This is a test", "Lyric video maker"],
        "sync_method": "auto"
    }
    
    response = requests.post(f"{BASE_URL}/api/sync-lyrics", json=payload)
    print(f"Lyric sync: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        print(f"Synced lyrics: {json.dumps(data['synced_lyrics'], indent=2)}")
        return data['synced_lyrics']
    else:
        print(f"Error: {response.text}")
        return None

def test_video_generation(filename, synced_lyrics):
    """Test video generation"""
    print(f"\nTesting video generation for {filename}...")
    
    payload = {
        "filename": filename,
        "synced_lyrics": synced_lyrics,
        "style_options": {
            "background_color": [0, 0, 50],  # Dark blue
            "text_color": [255, 255, 255],   # White
            "highlight_color": [255, 255, 0], # Yellow
            "font_size": 60
        }
    }
    
    response = requests.post(f"{BASE_URL}/api/generate-video", json=payload)
    print(f"Video generation: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        print(f"Video created: {data['video_filename']}")
        print(f"Download URL: {data['download_url']}")
        return data['video_filename']
    else:
        print(f"Error: {response.text}")
        return None

def test_download(video_filename):
    """Test video download"""
    print(f"\nTesting video download for {video_filename}...")
    
    response = requests.head(f"{BASE_URL}/api/download/{video_filename}")
    print(f"Download test: {response.status_code}")
    
    if response.status_code == 200:
        print(f"Content-Type: {response.headers.get('Content-Type')}")
        print(f"Content-Length: {response.headers.get('Content-Length')} bytes")
        return True
    else:
        print(f"Error: {response.status_code}")
        return False

def test_preview(video_filename):
    """Test video preview"""
    print(f"\nTesting video preview for {video_filename}...")
    
    response = requests.head(f"{BASE_URL}/api/preview/{video_filename}")
    print(f"Preview test: {response.status_code}")
    
    if response.status_code == 200:
        print(f"Content-Type: {response.headers.get('Content-Type')}")
        print(f"Content-Disposition: {response.headers.get('Content-Disposition')}")
        return True
    else:
        print(f"Error: {response.status_code}")
        return False

def main():
    """Run complete workflow test"""
    print("=== Lyric Video Maker - Complete Workflow Test ===\n")
    
    # Test each step
    if not test_health():
        print("❌ Health check failed!")
        return
    
    filename = test_audio_upload()
    if not filename:
        print("❌ Audio upload failed!")
        return
    
    synced_lyrics = test_lyric_sync(filename)
    if not synced_lyrics:
        print("❌ Lyric sync failed!")
        return
    
    video_filename = test_video_generation(filename, synced_lyrics)
    if not video_filename:
        print("❌ Video generation failed!")
        return
    
    if not test_download(video_filename):
        print("❌ Download test failed!")
        return
    
    if not test_preview(video_filename):
        print("❌ Preview test failed!")
        return
    
    print("\n🎉 All tests passed! The lyric video maker is working correctly!")
    print(f"\nGenerated video: {video_filename}")
    print(f"Download URL: http://localhost:8003/api/download/{video_filename}")
    print(f"Preview URL: http://localhost:8003/api/preview/{video_filename}")

if __name__ == "__main__":
    main()