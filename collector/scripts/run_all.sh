#!/bin/bash

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
LOG_FILE="$SCRIPT_DIR/../history.csv"
pids=()

if [[ ! -s "$LOG_FILE" ]]; then
    echo "timestamp,metric,value" > "$LOG_FILE"
fi

bash "$SCRIPT_DIR/cpu.sh" &
pids+=("$!")

bash "$SCRIPT_DIR/memory.sh" &
pids+=("$!")

bash "$SCRIPT_DIR/disk.sh" &
pids+=("$!")

bash "$SCRIPT_DIR/network.sh" &
pids+=("$!")

bash "$SCRIPT_DIR/load.sh" &
pids+=("$!")

bash "$SCRIPT_DIR/process_count.sh" &
pids+=("$!")

stop_scripts() {
    echo
    echo "Stopping collector scripts..."
    kill "${pids[@]}" 2>/dev/null
    wait 2>/dev/null
}

trap stop_scripts INT TERM

echo "All collectors are running. Press Ctrl+C to stop them."
wait