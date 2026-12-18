#!/bin/bash

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
LOG_FILE="$SCRIPT_DIR/../history.csv"

if [[ ! -s "$LOG_FILE" ]]; then
    printf "timestamp,metric,value\n" > "$LOG_FILE"
fi

read_cpu() {
    read -r _ user nice system idle iowait irq softirq steal _ < /proc/stat

    total=$((user + nice + system + idle + iowait + irq + softirq + steal))
    idle_total=$((idle + iowait))
}

read_cpu
previous_total=$total
previous_idle=$idle_total

while true
do
    sleep 1
    read_cpu

    total_change=$((total - previous_total))
    idle_change=$((idle_total - previous_idle))

    if (( total_change > 0 )); then
        cpu_percent=$((100 * (total_change - idle_change) / total_change))
        timestamp=$(date +%s)

        echo "$timestamp,cpu_percent,$cpu_percent" >> "$LOG_FILE"
        echo "CPU usage: $cpu_percent%"
    fi

    previous_total=$total
    previous_idle=$idle_total
done