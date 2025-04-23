import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProjectById, getFloors } from "../../utils/api";
import toast from "react-hot-toast";
import ModelViewer from "./ModelViewer";
import FloorDetailsModal from "./FloorDetailsModal";
import { format } from "date-fns";

// Weather icons
import {
  WiDaySunny,
  WiNightClear,
  WiDayCloudy,
  WiNightCloudy,
  WiCloud,
  WiCloudy,
  WiRain,
  WiDayRain,
  WiNightRain,
  WiThunderstorm,
  WiSnow,
  WiDaySnow,
  WiNightSnow,
  WiDayFog,
  WiNightFog,
  WiStrongWind,
} from "react-icons/wi";

const BuildProgress = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [floors, setFloors] = useState([]);
  const [selectedFloor, setSelectedFloor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [isDay, setIsDay] = useState(true);

  // Map WMO codes to conditions and icons
  const wmoToCondition = (code) => {
    const map = {
      0: "Clear",
      1: "Clear",
      2: "Partly Cloudy",
      3: "Cloudy",
      45: "Fog",
      48: "Fog",
      51: "Drizzle",
      53: "Drizzle",
      55: "Drizzle",
      56: "Freezing Drizzle",
      57: "Freezing Drizzle",
      61: "Rain",
      63: "Rain",
      65: "Heavy Rain",
      66: "Freezing Rain",
      67: "Freezing Rain",
      71: "Snow",
      73: "Snow",
      75: "Heavy Snow",
      77: "Snow Grains",
      80: "Rain Showers",
      81: "Rain Showers",
      82: "Heavy Rain Showers",
      85: "Snow Showers",
      86: "Snow Showers",
      95: "Thunderstorm",
      96: "Thunderstorm with Hail",
      99: "Thunderstorm with Hail",
    };
    return map[code] || "Clear";
  };

  const getWeatherIcon = (condition, isDay = true) => {
    const conditionLower = condition.toLowerCase();

    if (conditionLower.includes("clear")) {
      return isDay ? (
        <WiDaySunny className="text-yellow-400" />
      ) : (
        <WiNightClear className="text-blue-200" />
      );
    } else if (conditionLower.includes("partly cloudy")) {
      return isDay ? (
        <WiDayCloudy className="text-gray-400" />
      ) : (
        <WiNightCloudy className="text-gray-400" />
      );
    } else if (conditionLower.includes("cloudy")) {
      return <WiCloudy className="text-gray-400" />;
    } else if (conditionLower.includes("fog")) {
      return isDay ? (
        <WiDayFog className="text-gray-400" />
      ) : (
        <WiNightFog className="text-gray-400" />
      );
    } else if (conditionLower.includes("drizzle")) {
      return <WiRain className="text-blue-400" />;
    } else if (conditionLower.includes("rain")) {
      return isDay ? (
        <WiDayRain className="text-blue-500" />
      ) : (
        <WiNightRain className="text-blue-500" />
      );
    } else if (conditionLower.includes("snow")) {
      return isDay ? (
        <WiDaySnow className="text-blue-200" />
      ) : (
        <WiNightSnow className="text-blue-200" />
      );
    } else if (conditionLower.includes("thunder")) {
      return <WiThunderstorm className="text-yellow-500" />;
    } else {
      return isDay ? (
        <WiDaySunny className="text-yellow-400" />
      ) : (
        <WiNightClear className="text-blue-200" />
      );
    }
  };

  // Fetch project, floors, and weather data
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Fetch project data
      const projectData = await getProjectById(id);
      if (projectData.category !== "CNST") {
        toast.error("This project is not a construction project.");
        navigate("/projects");
        return;
      }
      setProject({
        id: projectData.id,
        name: projectData.name,
        city: projectData.city,
        model3durl: projectData.model3durl,
        floors: projectData.floors,
      });

      // Fetch floors data
      const floorsData = await getFloors(id);
      setFloors(
        floorsData.map((floor) => ({
          id: floor.id,
          name: floor.name,
          status: floor.status || "under_construction",
          contractor: floor.contractor || "TBD",
          completionDate: floor.completion_date || "TBD",
          layoutUrl: floor.layout_url || null,
          changeHistory: floor.change_history || [],
        }))
      );

      // Geocode city to coordinates using Nominatim
      const geocodeResponse = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          projectData.city
        )}&format=json`,
        { headers: { "User-Agent": "BuildVisionApp" } }
      );
      const geocodeData = await geocodeResponse.json();
      if (!geocodeData.length) {
        throw new Error("City not found");
      }
      const { lat, lon } = geocodeData[0];

      // Fetch weather data from Open-Meteo
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
          lat
        )}&longitude=${encodeURIComponent(
          lon
        )}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`
      );
      if (!weatherResponse.ok) {
        throw new Error(`Weather fetch failed: ${weatherResponse.statusText}`);
      }
      const weatherData = await weatherResponse.json();
      if (weatherData.error) {
        throw new Error(weatherData.reason || "Failed to fetch weather");
      }

      // Check if it's day or night based on current time
      const now = new Date();
      const hours = now.getHours();
      const isDayTime = hours >= 6 && hours < 20; // Simple day/night check
      setIsDay(isDayTime);

      setWeather({
        condition: wmoToCondition(weatherData.current_weather.weathercode),
        temp: Math.round(weatherData.current_weather.temperature),
        city: projectData.city,
        wmoCode: weatherData.current_weather.weathercode,
        windSpeed: weatherData.current_weather.windspeed,
        time: format(now, "h:mm a"),
        date: format(now, "EEEE, MMMM d"),
        isDay: isDayTime,
      });

      setForecast(
        weatherData.daily.time.slice(0, 7).map((time, index) => ({
          date: format(new Date(time), "EEE"),
          fullDate: format(new Date(time), "MMM d"),
          tempMax: Math.round(weatherData.daily.temperature_2m_max[index]),
          tempMin: Math.round(weatherData.daily.temperature_2m_min[index]),
          condition: wmoToCondition(weatherData.daily.weathercode[index]),
          wmoCode: weatherData.daily.weathercode[index],
        }))
      );
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to load project or weather data.");
      toast.error("Failed to load: " + err.message);
      navigate("/projects");
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle floor selection from 3D model
  const handleFloorSelect = (floorId) => {
    const floor = floors.find((f) => f.id === floorId);
    if (floor) {
      setSelectedFloor(floor);
      setIsModalOpen(true);
    }
  };

  // Close modal
  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedFloor(null);
  };

  // Update floor data after upload or changes
  const handleFloorUpdate = (updatedFloor) => {
    setFloors((prev) =>
      prev.map((f) => (f.id === updatedFloor.id ? updatedFloor : f))
    );
    setSelectedFloor(updatedFloor);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-buildvision-dark text-buildvision-text font-inter flex items-center justify-center md:ml-64">
        <svg
          className="animate-spin h-8 w-8 text-buildvision-accent"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <span className="ml-2">Loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-buildvision-dark text-buildvision-text font-inter flex items-center justify-center md:ml-64">
        <p className="text-red-400 bg-red-900/20 p-4 rounded-md">{error}</p>
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="min-h-screen bg-buildvision-dark text-buildvision-text font-inter relative">
      {/* Full-screen 3D Model */}
      <div className="absolute inset-0 z-0">
        <ModelViewer
          url={project.model3durl}
          floors={floors}
          onFloorSelect={handleFloorSelect}
          weather={weather?.condition}
          isDay={weather?.isDay}
        />
      </div>

      {/* Modern Weather Display and Forecast */}
      {weather && (
        <div className="fixed top-4 md:left-[276px] left-4 z-10 max-w-md w-full">
          <div className="bg-buildvision-card/80 backdrop-blur-md rounded-2xl border border-buildvision-border shadow-xl overflow-hidden">
            {/* Current Weather */}
            <div className="p-6 relative">
              {/* Background gradient based on weather */}
              <div
                className={`absolute inset-0 opacity-20 ${
                  weather.condition.toLowerCase().includes("rain")
                    ? "bg-gradient-to-br from-blue-700 to-blue-900"
                    : weather.condition.toLowerCase().includes("snow")
                    ? "bg-gradient-to-br from-blue-100 to-blue-300"
                    : weather.condition.toLowerCase().includes("cloud")
                    ? "bg-gradient-to-br from-gray-400 to-gray-600"
                    : weather.isDay
                    ? "bg-gradient-to-br from-yellow-400 to-orange-500"
                    : "bg-gradient-to-br from-blue-900 to-indigo-900"
                }`}
              ></div>

              <div className="relative">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold">{weather.city}</h3>
                    <p className="text-buildvision-accent text-sm">
                      {weather.date}
                    </p>
                    <p className="text-buildvision-accent/80 text-xs">
                      {weather.time}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-bold">{weather.temp}°C</div>
                    <div className="flex items-center justify-end">
                      <WiStrongWind className="text-buildvision-accent text-lg" />
                      <span className="text-buildvision-accent text-sm ml-1">
                        {weather.windSpeed} km/h
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center mt-4">
                  <div className="text-6xl">
                    {getWeatherIcon(weather.condition, weather.isDay)}
                  </div>
                  <p className="text-xl font-medium ml-3">
                    {weather.condition}
                  </p>
                </div>
              </div>
            </div>

            {/* 7-day forecast */}
            <div className="bg-buildvision-dark/50 p-4">
              <h4 className="text-sm font-semibold mb-3 text-buildvision-accent">
                7-Day Forecast
              </h4>
              <div className="grid grid-cols-7 gap-1">
                {forecast.map((day, index) => (
                  <div key={index} className="text-center">
                    <p className="text-xs font-medium mb-1">{day.date}</p>
                    <div className="text-2xl mx-auto">
                      {getWeatherIcon(day.condition, true)}
                    </div>
                    <div className="flex flex-col text-xs mt-1">
                      <span className="font-medium">{day.tempMax}°</span>
                      <span className="text-buildvision-accent">
                        {day.tempMin}°
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floor Details Modal */}
      {isModalOpen && selectedFloor && (
        <FloorDetailsModal
          floor={selectedFloor}
          onClose={handleModalClose}
          onUpdate={handleFloorUpdate}
        />
      )}
    </div>
  );
};

export default BuildProgress;
