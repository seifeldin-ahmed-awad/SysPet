#!/bin/bash

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
LOG_FILE="$SCRIPT_DIR/../history.csv"

if [[ ! -s "$LOG_FILE" ]]; then
    echo "timestamp,metric,value" > "$LOG_FILE"
fi

read_network() {
    awk '
        NR > 2 {
            gsub(":", "", $1)

            if ($1 != "lo") {
                received += $2
                sent += $10
            }
        }
        END {
            print received + 0, sent + 0
        }
    ' /proc/net/dev
}

read -r previous_received previous_sent < <(read_network)

while true
do
    sleep 1

    read -r current_received current_sent < <(read_network)

    received_per_second=$((current_received - previous_received))
    sent_per_second=$((current_sent - previous_sent))

    if (( received_per_second < 0 )); then
        received_per_second=0
    fi

    if (( sent_per_second < 0 )); then
        sent_per_second=0
    fi

    timestamp=$(date +%s)

    echo "Received: ${received_per_second} bytes/s | Sent: ${sent_per_second} bytes/s"
    echo "$timestamp,network_rx_bytes_per_sec,$received_per_second" >> "$LOG_FILE"
    echo "$timestamp,network_tx_bytes_per_sec,$sent_per_second" >> "$LOG_FILE"

    previous_received=$current_received
    previous_sent=$current_sent
done