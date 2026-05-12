#!/bin/bash

echo "🏨 Starting TerraSuite HMS..."

# Start Backend
echo "Starting FastAPI Backend on port 8000..."
cd backend
source .venv/bin/activate
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

# Wait a moment
sleep 2

# Start Java Scheduler
echo "Starting Java Scheduling Engine on port 8080..."
cd ../scheduler-service
chmod +x run.sh
./run.sh &
SCHEDULER_PID=$!
echo "Scheduler PID: $SCHEDULER_PID"

# Start Frontend
echo "Starting React Frontend on port 5173..."
cd ../frontend
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
npm run dev &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"

echo ""
echo "✨ TerraSuite is running!"
echo "➡️  Frontend: http://localhost:5173"
echo "➡️  Backend API: http://localhost:8000"
echo "➡️  Java Scheduler: http://localhost:8080"
echo "➡️  API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop all services."

# Trap Ctrl+C to kill all background processes
trap "echo 'Stopping TerraSuite...'; kill $BACKEND_PID $FRONTEND_PID $SCHEDULER_PID; exit" INT TERM

# Keep script running
wait
