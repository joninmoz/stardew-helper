#!/bin/bash

# Stardew Valley Image Downloader
# Downloads character portraits and item images from the Stardew Valley Wiki

BASE_DIR="$(dirname "$0")/.."
CHAR_DIR="$BASE_DIR/images/characters"
ITEM_DIR="$BASE_DIR/images/items"
CROP_DIR="$BASE_DIR/images/crops"

# Create directories if they don't exist
mkdir -p "$CHAR_DIR" "$ITEM_DIR" "$CROP_DIR"

echo "Downloading Stardew Valley images..."
echo "=================================="

# Character portraits (wiki uses consistent naming)
# Format: https://stardewvalleywiki.com/mediawiki/images/X/XX/Character.png
# The hash prefix varies, so we'll use the direct file pages

CHARACTERS=(
    "Abigail"
    "Alex"
    "Caroline"
    "Clint"
    "Demetrius"
    "Dwarf"
    "Elliott"
    "Emily"
    "Evelyn"
    "George"
    "Gus"
    "Haley"
    "Harvey"
    "Jas"
    "Jodi"
    "Kent"
    "Krobus"
    "Leah"
    "Leo"
    "Lewis"
    "Linus"
    "Marnie"
    "Maru"
    "Pam"
    "Penny"
    "Pierre"
    "Robin"
    "Sam"
    "Sandy"
    "Sebastian"
    "Shane"
    "Vincent"
    "Willy"
    "Wizard"
)

echo ""
echo "Downloading character portraits..."
for char in "${CHARACTERS[@]}"; do
    lowercase=$(echo "$char" | tr '[:upper:]' '[:lower:]')
    output_file="$CHAR_DIR/${lowercase}.png"

    if [ -f "$output_file" ]; then
        echo "  [SKIP] $char (already exists)"
        continue
    fi

    # Try the standard wiki portrait URL pattern
    url="https://stardewvalleywiki.com/mediawiki/images/thumb/8/8c/${char}.png/150px-${char}.png"

    echo "  Downloading $char..."
    curl -s -L -o "$output_file" "$url" 2>/dev/null

    # Check if download succeeded (file is larger than 1KB)
    if [ -f "$output_file" ] && [ $(stat -f%z "$output_file" 2>/dev/null || stat -c%s "$output_file" 2>/dev/null) -gt 1000 ]; then
        echo "  [OK] $char"
    else
        rm -f "$output_file" 2>/dev/null
        echo "  [FAILED] $char - manual download needed"
    fi

    sleep 0.5  # Be nice to the wiki server
done

# Common gift items
ITEMS=(
    "Amethyst"
    "Aquamarine"
    "Diamond"
    "Emerald"
    "Jade"
    "Ruby"
    "Topaz"
    "Quartz"
    "Prismatic_Shard:prismatic_shard"
    "Pearl"
    "Golden_Pumpkin:golden_pumpkin"
    "Coffee"
    "Beer"
    "Wine"
    "Pizza"
    "Salad"
    "Sashimi"
    "Pumpkin"
    "Melon"
    "Strawberry"
    "Cauliflower"
    "Blueberry"
    "Starfruit"
    "Ancient_Fruit:ancient_fruit"
    "Hot_Pepper:hot_pepper"
    "Poppy"
    "Sunflower"
    "Tulip"
    "Fairy_Rose:fairy_rose"
    "Truffle"
    "Goat_Cheese:goat_cheese"
    "Void_Egg:void_egg"
    "Duck_Feather:duck_feather"
    "Rabbit%27s_Foot:rabbits_foot"
    "Lobster"
    "Crab_Cakes:crab_cakes"
    "Gold_Bar:gold_bar"
    "Iridium_Bar:iridium_bar"
    "Battery_Pack:battery_pack"
)

echo ""
echo "Downloading item images..."
for item_spec in "${ITEMS[@]}"; do
    # Parse item:filename format
    if [[ "$item_spec" == *":"* ]]; then
        item="${item_spec%%:*}"
        filename="${item_spec##*:}"
    else
        item="$item_spec"
        filename=$(echo "$item" | tr '[:upper:]' '[:lower:]')
    fi

    output_file="$ITEM_DIR/${filename}.png"

    if [ -f "$output_file" ]; then
        echo "  [SKIP] $item (already exists)"
        continue
    fi

    display_name=$(echo "$item" | sed 's/_/ /g' | sed "s/%27/'/g")
    echo "  Downloading $display_name..."

    # Wiki item image URL pattern
    url="https://stardewvalleywiki.com/mediawiki/images/thumb/X/XX/${item}.png/48px-${item}.png"

    curl -s -L -o "$output_file" "$url" 2>/dev/null

    if [ -f "$output_file" ] && [ $(stat -f%z "$output_file" 2>/dev/null || stat -c%s "$output_file" 2>/dev/null) -gt 500 ]; then
        echo "  [OK] $display_name"
    else
        rm -f "$output_file" 2>/dev/null
        echo "  [FAILED] $display_name - manual download needed"
    fi

    sleep 0.3
done

# Crop images
CROPS=(
    "Parsnip"
    "Potato"
    "Cauliflower"
    "Garlic"
    "Kale"
    "Rhubarb"
    "Strawberry"
    "Melon"
    "Tomato"
    "Blueberry"
    "Hot_Pepper:hot_pepper"
    "Wheat"
    "Corn"
    "Starfruit"
    "Pumpkin"
    "Cranberries"
    "Eggplant"
    "Artichoke"
    "Grape"
    "Yam"
    "Sweet_Gem_Berry:sweet_gem_berry"
    "Ancient_Fruit:ancient_fruit"
    "Carrot"
    "Broccoli"
    "Powdermelon"
)

echo ""
echo "Downloading crop images..."
for crop_spec in "${CROPS[@]}"; do
    if [[ "$crop_spec" == *":"* ]]; then
        crop="${crop_spec%%:*}"
        filename="${crop_spec##*:}"
    else
        crop="$crop_spec"
        filename=$(echo "$crop" | tr '[:upper:]' '[:lower:]')
    fi

    output_file="$CROP_DIR/${filename}.png"

    if [ -f "$output_file" ]; then
        echo "  [SKIP] $crop (already exists)"
        continue
    fi

    display_name=$(echo "$crop" | sed 's/_/ /g')
    echo "  Downloading $display_name..."

    url="https://stardewvalleywiki.com/mediawiki/images/thumb/X/XX/${crop}.png/48px-${crop}.png"

    curl -s -L -o "$output_file" "$url" 2>/dev/null

    if [ -f "$output_file" ] && [ $(stat -f%z "$output_file" 2>/dev/null || stat -c%s "$output_file" 2>/dev/null) -gt 500 ]; then
        echo "  [OK] $display_name"
    else
        rm -f "$output_file" 2>/dev/null
        echo "  [FAILED] $display_name - manual download needed"
    fi

    sleep 0.3
done

echo ""
echo "=================================="
echo "Download complete!"
echo ""
echo "Note: Some images may have failed due to wiki URL structure."
echo "For failed images, download manually from: https://stardewvalleywiki.com"
echo ""
echo "Image locations:"
echo "  Characters: $CHAR_DIR"
echo "  Items: $ITEM_DIR"
echo "  Crops: $CROP_DIR"
