#!/bin/bash

while true
do
    process_count=$(ps -e --no-headers | wc -l)
    echo "Running processes: $process_count"
    sleep 1
done