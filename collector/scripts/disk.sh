#!/bin/bash

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
LOG_FILE="$SCRIPT_DIR/../history.csv"

if [[ ! -s "$LOG_FILE" ]]; then
    echo "timestamp,metric,value" > "$LOG_FILE"
fi

while true
do
    disk_values=$(df -P / | awk 'NR == 2 {
        gsub("%", "", $5)
        free_percent = 100 - $5
        free_gb = $4 / 1024 / 1024
        printf "%.0f %.2f", free_percent, free_gb
    }')

    read -r free_percent free_gb <<< "$disk_values"
    timestamp=$(date +%s)

    echo "Free disk space: ${free_percent}% (${free_gb} GB)"
    echo "$timestamp,disk_free_percent,$free_percent" >> "$LOG_FILE"

    sleep 1
done