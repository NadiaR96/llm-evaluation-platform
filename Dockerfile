FROM python:3.11-slim

# Create non-root user for running the application
RUN useradd -m -u 1000 user
ENV HOME=/home/user \
    PATH=/home/user/.local/bin:$PATH \
    HF_HOME=/home/user/.cache/huggingface

WORKDIR /app

# Install dependencies as root before dropping privileges
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy only required directories explicitly
COPY --chown=user:user backend ./backend
COPY --chown=user:user utils ./utils
COPY --chown=user:user data ./data

RUN mkdir -p /app/data /home/user/.cache/huggingface && \
    chown -R user:user /app /home/user/.cache

USER user

# Download NLTK corpora as the non-root user so ~/.nltk_data is owned by user
RUN python ./utils/setup_nltk.py

# Default command keeps GitHub Actions CI unit tests green
CMD ["python", "-m", "unittest", "discover", "-s", "backend/tests/unit", "-p", "test_*.py"]
