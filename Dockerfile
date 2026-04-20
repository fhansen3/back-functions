# Use the official Python image
FROM python:3.11-slim

# Create app directory
WORKDIR /app

# Install dependencies
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy app code
COPY app.py ./

# Env for Flask / Cloud Run
ENV PORT=8080

# Expose port
EXPOSE 8080

# Use gunicorn in Cloud Run
CMD ["gunicorn", "-b", ":8080", "app:app"]

