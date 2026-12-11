#!/bin/bash
set -e  # Exit immediately on error

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_ROOT"

echo "Starting build..."

if [ "${BUILD_DRY_RUN:-0}" = "1" ]; then
  echo "Dry run: would clean processed images, compress uploads, and build Eleventy."
  echo "Build complete!"
  exit 0
fi

# 0. Ensure _processed folder exists
PROCESSED_DIR="content/uploads/_processed"
if [ ! -d "$PROCESSED_DIR" ]; then
  echo "Creating _processed folder for compressed images..."
  mkdir -p "$PROCESSED_DIR"
fi

# 1. Clean old compressed images
echo "Cleaning old compressed images from $PROCESSED_DIR..."
find "$PROCESSED_DIR" -type f -name "*.webp" -exec rm -f {} \;

# 2. Compress images
if [ -f ./build_scripts/compress-images.sh ]; then
  echo "Compressing images from content/uploads..."
  if command -v cwebp >/dev/null 2>&1; then
    bash ./build_scripts/compress-images.sh
  elif command -v node >/dev/null 2>&1; then
    echo "cwebp was not found; using the Node.js Sharp fallback..."
    node ./build_scripts/compress-images-fallback.mjs
  else
    echo "Error: neither cwebp nor node is available for image compression." >&2
    exit 1
  fi
else
  echo "Warning: compress-images.sh not found, skipping compression."
fi

# 3. Build Eleventy site
echo "Building Eleventy site..."
npx --no-install @11ty/eleventy

# 4. Build complete
echo "Build complete!"
echo "Site is output to _site/"