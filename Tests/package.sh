#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p Saved/QA
"./Package Mac.command" >Saved/QA/package.log 2>&1 || { tail -45 Saved/QA/package.log; exit 1; }
if grep -E 'Failed to compile Material|Ensure condition failed|Error:|error:' Saved/QA/package.log; then exit 1; fi
tail -10 Saved/QA/package.log
