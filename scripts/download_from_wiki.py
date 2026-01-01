#!/usr/bin/env python3
"""
Stardew Valley Image Downloader - Smart Version
Fetches images by scraping wiki pages to get correct URLs.
"""

import json
import os
import re
import time
import urllib.request
from pathlib import Path
from html.parser import HTMLParser

SCRIPT_DIR = Path(__file__).parent
BASE_DIR = SCRIPT_DIR.parent
IMAGES_DIR = BASE_DIR / "images"
WIKI_BASE = "https://stardewvalleywiki.com"

# Items to download with their wiki page names
ITEMS = [
    "Amethyst", "Aquamarine", "Diamond", "Emerald", "Jade", "Ruby", "Topaz",
    "Quartz", "Prismatic_Shard", "Pearl", "Golden_Pumpkin", "Rabbit%27s_Foot",
    "Coffee", "Beer", "Wine", "Mead", "Pale_Ale", "Pizza", "Salad", "Sashimi",
    "Ice_Cream", "Chocolate_Cake", "Pink_Cake", "Pumpkin", "Melon", "Strawberry",
    "Cauliflower", "Blueberry", "Starfruit", "Ancient_Fruit", "Hot_Pepper",
    "Poppy", "Sunflower", "Tulip", "Fairy_Rose", "Truffle", "Goat_Cheese",
    "Void_Egg", "Duck_Feather", "Lobster", "Crab_Cakes", "Gold_Bar",
    "Iridium_Bar", "Battery_Pack", "Frozen_Tear", "Obsidian", "Coconut",
    "Mango", "Daffodil", "Dandelion", "Leek", "Green_Tea", "Cloth", "Wool",
    "Egg", "Milk", "Hardwood", "Catfish", "Octopus", "Purple_Mushroom",
    "Solar_Essence", "Void_Essence", "Omni_Geode", "Parsnip", "Potato",
    "Garlic", "Kale", "Rhubarb", "Green_Bean", "Blue_Jazz", "Coffee_Bean",
    "Carrot", "Tomato", "Wheat", "Corn", "Hops", "Radish", "Red_Cabbage",
    "Summer_Spangle", "Summer_Squash", "Cranberries", "Eggplant", "Artichoke",
    "Grape", "Yam", "Beet", "Bok_Choy", "Amaranth", "Sweet_Gem_Berry",
    "Broccoli", "Powdermelon"
]

class ImageURLParser(HTMLParser):
    """Parse wiki page to find item image URL."""
    def __init__(self, item_name):
        super().__init__()
        self.item_name = item_name
        self.image_url = None

    def handle_starttag(self, tag, attrs):
        if tag == 'img' and not self.image_url:
            attrs_dict = dict(attrs)
            src = attrs_dict.get('src', '')
            alt = attrs_dict.get('alt', '')

            # Look for the main item sprite
            if f'{self.item_name}.png' in src or self.item_name.replace('_', ' ') in alt:
                if '/mediawiki/images/' in src and '/thumb/' not in src:
                    self.image_url = src
                elif '/mediawiki/images/' in src:
                    # Convert thumb URL to full image URL
                    # /mediawiki/images/thumb/X/XX/Name.png/48px-Name.png
                    # -> /mediawiki/images/X/XX/Name.png
                    match = re.search(r'/mediawiki/images/thumb/(\w)/(\w+)/([^/]+\.png)', src)
                    if match:
                        self.image_url = f"/mediawiki/images/{match.group(1)}/{match.group(2)}/{match.group(3)}"


def get_image_url_from_wiki(item_name):
    """Fetch wiki page and extract image URL."""
    url = f"{WIKI_BASE}/{item_name}"
    try:
        request = urllib.request.Request(url, headers={'User-Agent': 'StardewHelper/1.0'})
        with urllib.request.urlopen(request, timeout=15) as response:
            html = response.read().decode('utf-8')

        # Use regex to find the image URL directly
        # Look for pattern like: /mediawiki/images/X/XX/ItemName.png
        clean_name = item_name.replace('%27', "'")
        pattern = rf'/mediawiki/images/[a-f0-9]/[a-f0-9]{{2}}/{re.escape(clean_name)}\.png'
        match = re.search(pattern, html)
        if match:
            return match.group(0)

        # Try alternate patterns
        pattern2 = rf'src="(/mediawiki/images/[^"]+{re.escape(clean_name)}\.png)"'
        match2 = re.search(pattern2, html, re.IGNORECASE)
        if match2:
            return match2.group(1)

        return None
    except Exception as e:
        print(f"    Error fetching page: {e}")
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
    print("Stardew Valley Wiki Image Downloader")
    print("=" * 50)

    item_dir = IMAGES_DIR / "items"
    crop_dir = IMAGES_DIR / "crops"
    item_dir.mkdir(parents=True, exist_ok=True)
    crop_dir.mkdir(parents=True, exist_ok=True)

    # List of crop names for sorting
    crops = {
        "Parsnip", "Potato", "Cauliflower", "Garlic", "Kale", "Rhubarb",
        "Strawberry", "Green_Bean", "Blue_Jazz", "Tulip", "Coffee_Bean",
        "Carrot", "Melon", "Tomato", "Blueberry", "Hot_Pepper", "Wheat",
        "Corn", "Starfruit", "Hops", "Radish", "Red_Cabbage", "Poppy",
        "Summer_Spangle", "Sunflower", "Summer_Squash", "Pumpkin",
        "Cranberries", "Eggplant", "Artichoke", "Grape", "Yam", "Beet",
        "Bok_Choy", "Amaranth", "Fairy_Rose", "Sweet_Gem_Berry",
        "Ancient_Fruit", "Broccoli", "Powdermelon"
    }

    stats = {'success': 0, 'failed': 0, 'skipped': 0}

    print("\nDownloading images from wiki pages...\n")

    for item in ITEMS:
        clean_name = item.replace('%27', '').replace("'", "")
        filename = clean_name.lower().replace(' ', '_') + '.png'

        # Determine output directory
        if item in crops or item.replace('%27', "'") in crops:
            output_path = crop_dir / filename
            category = "crop"
        else:
            output_path = item_dir / filename
            category = "item"

        display_name = item.replace('_', ' ').replace('%27', "'")

        if output_path.exists() and output_path.stat().st_size > 100:
            print(f"[SKIP] {display_name}")
            stats['skipped'] += 1
            continue

        print(f"[FETCH] {display_name}...", end=" ", flush=True)

        # Get image URL from wiki page
        image_url = get_image_url_from_wiki(item)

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

        time.sleep(0.5)  # Rate limiting

    print("\n" + "=" * 50)
    print("Complete!")
    print(f"  Success: {stats['success']}")
    print(f"  Skipped: {stats['skipped']}")
    print(f"  Failed: {stats['failed']}")


if __name__ == "__main__":
    main()
