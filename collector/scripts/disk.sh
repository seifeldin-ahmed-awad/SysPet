#!/bin/bash

while true
do
    disk_line=$(df -P / | awk 'NR == 2 {print $4, $5}')
    read -r free_kb used_percent <<< "$disk_line"

    free_gb=$((free_kb / 1024 / 1024))
    free_percent=$((100 - ${used_percent%\%}))

    echo "Free disk space: ${free_gb} GB (${free_percent}%)"
    sleep 1
done