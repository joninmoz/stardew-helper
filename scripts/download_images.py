#!/usr/bin/env python3
"""
Stardew Valley Image Downloader
Downloads character portraits and item images from the Stardew Valley Wiki.
"""

import json
import os
import time
import urllib.request
from pathlib import Path

# Get the script directory
SCRIPT_DIR = Path(__file__).parent
BASE_DIR = SCRIPT_DIR.parent
IMAGES_DIR = BASE_DIR / "images"

def download_image(url, output_path, name):
    """Download an image from URL to output path."""
    if output_path.exists():
        print(f"  [SKIP] {name} (already exists)")
        return True

    try:
        # Create a request with a user agent
        request = urllib.request.Request(
            url,
            headers={'User-Agent': 'StardewHelperApp/1.0'}
        )

        with urllib.request.urlopen(request, timeout=10) as response:
            data = response.read()

            # Check if we got actual image data (not an error page)
            if len(data) > 500:
                output_path.parent.mkdir(parents=True, exist_ok=True)
                with open(output_path, 'wb') as f:
                    f.write(data)
                print(f"  [OK] {name}")
                return True
            else:
                print(f"  [FAILED] {name} - response too small")
                return False

    except Exception as e:
        print(f"  [FAILED] {name} - {str(e)[:50]}")
        return False

def main():
    # Load the image URLs
    urls_file = SCRIPT_DIR / "image_urls.json"
    with open(urls_file, 'r') as f:
        data = json.load(f)

    print("Stardew Valley Image Downloader")
    print("=" * 40)

    stats = {'downloaded': 0, 'skipped': 0, 'failed': 0}

    # Download character portraits
    print("\nDownloading character portraits...")
    char_dir = IMAGES_DIR / "characters"
    for name, url in data['characters']['urls'].items():
        output_path = char_dir / f"{name}.png"
        result = download_image(url, output_path, name.title())
        if result:
            if output_path.exists() and output_path.stat().st_size > 500:
                stats['downloaded'] += 1
            else:
                stats['skipped'] += 1
        else:
            stats['failed'] += 1
        time.sleep(0.3)  # Be nice to the wiki server

    # Download item images
    print("\nDownloading item images...")
    item_dir = IMAGES_DIR / "items"
    for name, url in data['items']['urls'].items():
        output_path = item_dir / f"{name}.png"
        display_name = name.replace('_', ' ').title()
        result = download_image(url, output_path, display_name)
        if result:
            if output_path.exists() and output_path.stat().st_size > 500:
                stats['downloaded'] += 1
            else:
                stats['skipped'] += 1
        else:
            stats['failed'] += 1
        time.sleep(0.3)

    # Download crop images
    print("\nDownloading crop images...")
    crop_dir = IMAGES_DIR / "crops"
    for name, url in data['crops']['urls'].items():
        output_path = crop_dir / f"{name}.png"
        display_name = name.replace('_', ' ').title()
        result = download_image(url, output_path, display_name)
        if result:
            if output_path.exists() and output_path.stat().st_size > 500:
                stats['downloaded'] += 1
            else:
                stats['skipped'] += 1
        else:
            stats['failed'] += 1
        time.sleep(0.3)

    # Print summary
    print("\n" + "=" * 40)
    print("Download Complete!")
    print(f"  Downloaded: {stats['downloaded']}")
    print(f"  Skipped (existing): {stats['skipped']}")
    print(f"  Failed: {stats['failed']}")
    print(f"\nImages saved to: {IMAGES_DIR}")

    if stats['failed'] > 0:
        print("\nNote: Some images failed to download.")
        print("You can manually download them from: https://stardewvalleywiki.com")

if __name__ == "__main__":
    main()
