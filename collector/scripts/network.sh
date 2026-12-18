#!/bin/bash

read_network() {
    awk -F'[: ]+' '
        NR > 2 && $2 != "lo" {
            received += $3
            sent += $11
        }
        END { print received + 0, sent + 0 }
    ' /proc/net/dev
}

read -r old_received old_sent <<< "$(read_network)"

while true
do
    sleep 1
    read -r new_received new_sent <<< "$(read_network)"

    received_per_second=$((new_received - old_received))
    sent_per_second=$((new_sent - old_sent))

    echo "Received: ${received_per_second} bytes/s | Sent: ${sent_per_second} bytes/s"

    old_received=$new_received
    old_sent=$new_sent
done