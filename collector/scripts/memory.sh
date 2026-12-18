#!/bin/bash

while true
do
    memory_percent=$(free | awk '/Mem:/ {printf "%.0f", $3 / $2 * 100}')
    echo "Memory usage: ${memory_percent}%"
    sleep 1
done