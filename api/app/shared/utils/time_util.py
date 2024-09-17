import time


def get_elapsed_time(start: float) -> str:
    diff_sec = int(time.time() - start)
    elapsed_hour = diff_sec // 3600
    elapsed_minute = (diff_sec % 3600) // 60
    elapsed_second = diff_sec % 3600 % 60
    format_elapsed_time = (
        str(elapsed_hour).zfill(2) + ":" + str(elapsed_minute).zfill(2) + ":" + str(elapsed_second).zfill(2)
    )

    return format_elapsed_time
