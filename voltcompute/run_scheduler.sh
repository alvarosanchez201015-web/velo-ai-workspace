#!/bin/bash

# VoltCompute Scheduler Script
# Usage: Add to crontab to run every 60 minutes
# Example corn entry:
# 0 * * * * /path/to/voltcompute/run_scheduler.sh >> /path/to/voltcompute/cron.log 2>&1

# Navigate to script directory
cd "$(dirname "$0")"

# Activate virtual env if exists, or use system python
# source venv/bin/activate

# Execute Scraper
echo "[$(date)] Starting VoltCompute Scraper..."
python3 scraper.py
echo "[$(date)] Finished."
