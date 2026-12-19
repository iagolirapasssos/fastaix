#!/usr/bin/env bash
echo "============================================================================"
echo "  FastAIX Local Build Server v2.2.0 for MIT App Inventor and Kodular"
echo "  Fast-CLI by Jewel: https://github.com/jewelshkjony/fast-cli"
echo "============================================================================"
echo ""

if ! command -v node >/dev/null 2>&1; then
    echo "[ERROR] Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/ or your package manager."
    exit 1
fi

echo "[INFO] Starting FastAIX local build server v2.2.0..."
echo "[INFO] Keep this terminal open while using FastAIX Studio in your browser!"
echo ""
node server.js
