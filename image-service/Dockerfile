FROM python:3.10-slim

WORKDIR /app

# Install build dependencies for package builds
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

# Install dependencies, utilizing the PyTorch CPU index URL
RUN pip install uv && uv pip install --system --no-cache -r requirements.txt

COPY . .

EXPOSE 8001

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
