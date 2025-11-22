FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create a non-root user
RUN adduser --disabled-password --gecos '' appuser

# Create data directory and set permissions
RUN mkdir -p /app/data && chown -R appuser:appuser /app/data

USER appuser

# Expose port
EXPOSE 8000

# Run production server
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
