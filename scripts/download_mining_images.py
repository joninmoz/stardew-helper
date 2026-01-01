#!/usr/bin/env python3
"""Download mining-related images from Stardew Valley Wiki."""

import re
import time
import urllib.request
from pathlib import Path

SCRIPT_DIR = Path(__file__).parent
BASE_DIR = SCRIPT_DIR.parent
MINING_DIR = BASE_DIR / "images" / "mining"
WIKI_BASE = "https://stardewvalleywiki.com"

# Items to download: (wiki_name, local_filename)
ITEMS = [
    # Ores
    ("Copper_Ore", "copper_ore"),
    ("Iron_Ore", "iron_ore"),
    ("Gold_Ore", "gold_ore"),
    ("Iridium_Ore", "iridium_ore"),
    ("Radioactive_Ore", "radioactive_ore"),
    # Bars
    ("Copper_Bar", "copper_bar"),
    ("Iron_Bar", "iron_bar"),
    ("Gold_Bar", "gold_bar"),
    ("Iridium_Bar", "iridium_bar"),
    ("Radioactive_Bar", "radioactive_bar"),
    # Gems
    ("Prismatic_Shard", "prismatic_shard"),
    ("Diamond", "diamond"),
    ("Ruby", "ruby"),
    ("Emerald", "emerald"),
    ("Jade", "jade"),
    ("Aquamarine", "aquamarine"),
    ("Amethyst", "amethyst"),
    ("Topaz", "topaz"),
    # Monsters
    ("Dust_Sprite", "dust_sprite"),
    ("Ghost", "ghost"),
    ("Purple_Slime", "purple_slime"),
    ("Iridium_Bat", "iridium_bat"),
    ("Serpent", "serpent"),
    ("Metal_Head", "metal_head"),
    ("Shadow_Brute", "shadow_brute"),
    ("Green_Slime", "green_slime"),
    ("Skeleton", "skeleton"),
    ("Mummy", "mummy"),
    # Other
    ("Coal", "coal"),
    ("Bomb", "bomb"),
    ("Mega_Bomb", "mega_bomb"),
    ("Staircase", "staircase"),
]

def get_image_url_from_wiki(item_name):
    """Fetch wiki page and extract image URL."""
    url = f"{WIKI_BASE}/{item_name}"
    try:
        request = urllib.request.Request(url, headers={'User-Agent': 'StardewHelper/1.0'})
        with urllib.request.urlopen(request, timeout=15) as response:
            html = response.read().decode('utf-8')

        # Look for image URL pattern
        clean_name = item_name.replace('%27', "'")
        pattern = rf'/mediawiki/images/[a-f0-9]/[a-f0-9]{{2}}/{re.escape(clean_name)}\.png'
        match = re.search(pattern, html)
        if match:
            return match.group(0)
        return None
    except Exception as e:
        print(f"    Error: {e}")
        return None

def download_image(url, output_path):
    """Download image from URL."""
    try:
        full_url = WIKI_BASE + url if url.startswith('/') else url
        request = urllib.request.Request(full_url, headers={'User-Agent': 'StardewHelper/1.0'})
        with urllib.request.urlopen(request, timeout=10) as response:
            data = response.read()
            if len(data) > 100:
                with open(output_path, 'wb') as f:
                    f.write(data)
                return True
    except Exception as e:
        print(f"    Download error: {e}")
    return False

def main():
    print("Downloading Mining Images")
    print("=" * 40)

    MINING_DIR.mkdir(parents=True, exist_ok=True)

    stats = {'success': 0, 'failed': 0, 'skipped': 0}

    for wiki_name, local_name in ITEMS:
        output_path = MINING_DIR / f"{local_name}.png"
        display_name = wiki_name.replace('_', ' ')

        if output_path.exists() and output_path.stat().st_size > 100:
            print(f"[SKIP] {display_name}")
            stats['skipped'] += 1
            continue

        print(f"[FETCH] {display_name}...", end=" ", flush=True)

        image_url = get_image_url_from_wiki(wiki_name)

        if image_url:
            if download_image(image_url, output_path):
                print("OK")
                stats['success'] += 1
            else:
                print("DOWNLOAD FAILED")
                stats['failed'] += 1
        else:
            print("URL NOT FOUND")
            stats['failed'] += 1

        time.sleep(0.4)

    # Download location images (these are larger/different)
    print("\nDownloading location icons...")
    location_items = [
        ("The_Mines", "the_mines"),
        ("Skull_Cavern", "skull_cavern"),
        ("Volcano_Dungeon", "volcano_dungeon"),
        ("Quarry", "quarry_mine"),
    ]

    for wiki_name, local_name in location_items:
        output_path = MINING_DIR / f"{local_name}.png"
        display_name = wiki_name.replace('_', ' ')

        if output_path.exists() and output_path.stat().st_size > 100:
            print(f"[SKIP] {display_name}")
            stats['skipped'] += 1
            continue

        print(f"[FETCH] {display_name}...", end=" ", flush=True)

        image_url = get_image_url_from_wiki(wiki_name)

        if image_url:
            if download_image(image_url, output_path):
                print("OK")
                stats['success'] += 1
            else:
                print("DOWNLOAD FAILED")
                stats['failed'] += 1
        else:
            print("URL NOT FOUND")
            stats['failed'] += 1

        time.sleep(0.4)

    print("\n" + "=" * 40)
    print("Complete!")
    print(f"  Success: {stats['success']}")
    print(f"  Skipped: {stats['skipped']}")
    print(f"  Failed: {stats['failed']}")

if __name__ == "__main__":
    main()
