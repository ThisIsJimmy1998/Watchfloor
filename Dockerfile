FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --create-home --uid 10001 app && mkdir -p runs && chown -R app:app /app
USER app
ENV PYTHONUNBUFFERED=1 PORT=8501
EXPOSE 8501
HEALTHCHECK CMD python -c "import os,urllib.request;urllib.request.urlopen('http://127.0.0.1:%s/_stcore/health' % os.environ.get('PORT','8501'))"
CMD streamlit run watchfloor/app.py --server.port=${PORT} --server.address=0.0.0.0 --server.headless=true
