import multiprocessing

# Количество воркеров = (2 * CPU cores) + 1
workers = multiprocessing.cpu_count() * 2 + 1
worker_class = "uvicorn.workers.UvicornWorker"
bind = "0.0.0.0:8800"
timeout = 120
keepalive = 5
