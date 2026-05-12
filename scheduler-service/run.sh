#!/bin/bash

# Compile the Java code
echo "Compiling Java Scheduling Engine..."
find src -name "*.java" > sources.txt
javac -d bin @sources.txt
rm sources.txt

# Run the server
echo "Starting Java Scheduling Engine on port 8080..."
java -cp bin com.terrasuite.scheduler.SchedulerServer
