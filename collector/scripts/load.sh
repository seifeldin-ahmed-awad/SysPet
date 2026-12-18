#!/bin/bash

while true
do
    load=$(awk '{print $1, $2, $3}' /proc/loadavg)
    echo "Load average (1, 5, 15 min): $load"
    sleep 1
done