FROM --platform=linux/amd64 python:3.11

WORKDIR /usr/src/api
RUN apt -y update && apt -y upgrade
RUN apt -y install libopencv-dev

COPY requirements.txt ./

RUN pip install --no-cache-dir --upgrade -r requirements.txt

COPY . .

RUN cd submodules/peneditor && pip install .
EXPOSE 8000

CMD ["fastapi", "run", "app/main.py", "--port", "8000", "--workers", "4"]