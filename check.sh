#!/bin/sh
set -eu
cd "$(dirname "$0")"
python3 build.py
node tests/game.cjs
node tests/sdk.cjs
python3 tests/package_check.py
