#!/bin/bash

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
LOG_FILE="$SCRIPT_DIR/../history.csv"

if [[ ! -s "$LOG_FILE" ]]; then
    echo "timestamp,metric,value" > "$LOG_FILE"
fi

while true
do
    process_count=$(ps -e --no-headers | wc -l)
    timestamp=$(date +%s)

    echo "Running processes: $process_count"
    echo "$timestamp,process_count,$process_count" >> "$LOG_FILE"

    sleep 1
done