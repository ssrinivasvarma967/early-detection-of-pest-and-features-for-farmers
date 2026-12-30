import urllib.request
import urllib.parse
import json


def get_weather(latitude, longitude):

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": (
            "temperature_2m,"
            "relative_humidity_2m,"
            "precipitation,"
            "wind_speed_10m,"
            "weather_code"
        ),
        "hourly": (
            "temperature_2m,"
            "relative_humidity_2m,"
            "precipitation_probability,"
            "precipitation"
        ),
        "forecast_hours": 6,
        "timezone": "auto"
    }

    url = (
        "https://api.open-meteo.com/v1/forecast?"
        + urllib.parse.urlencode(params)
    )

    with urllib.request.urlopen(url, timeout=10) as response:

        data = json.loads(
            response.read().decode("utf-8")
        )

    current = data["current"]

    return {
        "latitude": latitude,
        "longitude": longitude,

        "temperature": current["temperature_2m"],

        "humidity": current["relative_humidity_2m"],

        "precipitation": current["precipitation"],

        "wind_speed": current["wind_speed_10m"],

        "weather_code": current["weather_code"],

        "hourly": {
            "time": data["hourly"]["time"],
            "temperature": data["hourly"]["temperature_2m"],
            "humidity": data["hourly"]["relative_humidity_2m"],
            "rain_probability": data["hourly"]["precipitation_probability"],
            "precipitation": data["hourly"]["precipitation"]
        }
    }