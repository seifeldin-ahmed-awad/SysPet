#!/bin/bash

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
LOG_FILE="$SCRIPT_DIR/../history.csv"

if [[ ! -s "$LOG_FILE" ]]; then
    echo "timestamp,metric,value" > "$LOG_FILE"
fi

while true
do
    memory_percent=$(free | awk '/^Mem:/ {
        if ($2 > 0) {
            printf "%.0f", (($2 - $7) / $2) * 100
        } else {
            print 0
        }
    }')

    timestamp=$(date +%s)

    echo "Memory usage: ${memory_percent}%"
    echo "$timestamp,memory_percent,$memory_percent" >> "$LOG_FILE"

    sleep 1
done