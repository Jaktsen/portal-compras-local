#!/bin/bash
# Alternative build script for Jenkins if shared library doesn't support nodeOptions
# Usage: ./build-production.sh

set -e  # Exit on error

echo "=========================================="
echo "Angular Build for Production (Node.js 17+)"
echo "=========================================="

# Set Node.js options for OpenSSL compatibility
export NODE_OPTIONS="--openssl-legacy-provider"

echo "Node.js version: $(node --version)"
echo "npm version: $(npm --version)"
echo "NODE_OPTIONS: $NODE_OPTIONS"
echo ""

# Verify Angular CLI is available
if ! command -v ng &> /dev/null; then
    echo "Angular CLI not found in PATH"
    echo "Using npx or local installation..."
    NG_CMD="npx ng"
else
    NG_CMD="ng"
fi

echo "Building application..."
echo "Command: $NG_CMD build --configuration production"
#echo "Command: $NG_CMD build"
echo ""

# Run the build
$NG_CMD build --configuration production
#$NG_CMD build

# Check build result
if [ $? -eq 0 ]; then
    echo ""
    echo "=========================================="
    echo "✓ Build completed successfully!"
    echo "=========================================="
    echo "Output directory: dist/"
    ls -lh dist/ 2>/dev/null || echo "Build output created"
else
    echo ""
    echo "=========================================="
    echo "✗ Build failed!"
    echo "=========================================="
    exit 1
fi
