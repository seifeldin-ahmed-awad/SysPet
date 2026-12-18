#!/bin/bash

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
LOG_FILE="$SCRIPT_DIR/../history.csv"

if [[ ! -s "$LOG_FILE" ]]; then
    echo "timestamp,metric,value" > "$LOG_FILE"
fi

while true
do
    read -r load1 load5 load15 _ < /proc/loadavg
    timestamp=$(date +%s)

    echo "Load average (1, 5, 15 min): $load1 $load5 $load15"
    echo "$timestamp,load_1m,$load1" >> "$LOG_FILE"
    echo "$timestamp,load_5m,$load5" >> "$LOG_FILE"
    echo "$timestamp,load_15m,$load15" >> "$LOG_FILE"

    sleep 1
done