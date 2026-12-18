#!/bin/bash

read_cpu() {
    read -r label user nice system idle rest < /proc/stat
    echo "$((user + nice + system)) $idle"
}

read -r previous_busy previous_idle <<< "$(read_cpu)"

while true
do
    sleep 1
    read -r current_busy current_idle <<< "$(read_cpu)"

    busy_change=$((current_busy - previous_busy))
    idle_change=$((current_idle - previous_idle))
    total_change=$((busy_change + idle_change))

    if (( total_change > 0 )); then
        cpu_percent=$((100 * busy_change / total_change))
        echo "CPU usage: $cpu_percent%"
    fi

    previous_busy=$current_busy
    previous_idle=$current_idle
done