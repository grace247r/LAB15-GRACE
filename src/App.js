import { useState } from "react";
import axios from "axios";

// Ganti dengan KUNCI API WeatherAPI Anda.
const WEATHERAPI_KEY = "4b1851909fec48e2b1a63925252011";

function App() {
  const [city, setCity] = useState("");
  const [days, setDays] = useState(1);
  const [weatherForecast, setWeatherForecast] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchWeather = async (cityName, dayCount) => {
    setError("");
    setLoading(true);
    setWeatherForecast(null);

    const dayCountInt = parseInt(dayCount, 10);

    // Langkah 3: Validasi Input Jumlah Hari
    if (isNaN(dayCountInt) || dayCountInt < 1 || dayCountInt > 14) {
      setError("Pesan Peringatan: Jumlah hari harus antara 1 dan 14.");
      setLoading(false);
      return;
    }

    if (!cityName) {
      setError("Masukkan nama kota!");
      setLoading(false);
      return;
    }

    try {
      // Langkah 1: Menggunakan WeatherAPI Forecast API
      const response = await axios.get(
        `http://api.weatherapi.com/v1/forecast.json?key=${WEATHERAPI_KEY}&q=${cityName}&days=${dayCountInt}`
      );

      const data = response.data;

      // Langkah 2: Memproses Ramalan Harian
      const dailyForecast = data.forecast.forecastday.map((day) => ({
        date: day.date,
        temp_c: day.day.maxtemp_c,
        description: day.day.condition.text,
        icon: day.day.condition.icon,
        humidity: day.day.avghumidity,
        sunrise: day.astro.sunrise,
        sunset: day.astro.sunset,
      }));

      setWeatherForecast({
        location: data.location,
        forecast: dailyForecast,
      });

      // Langkah 4: Menampilkan Riwayat Pencarian Kota (Mencegah Duplikasi)
      setHistory((prevHistory) => {
        const lowerCaseCity = cityName.toLowerCase();
        if (!prevHistory.map((c) => c.toLowerCase()).includes(lowerCaseCity)) {
          return [...prevHistory, cityName];
        }
        return prevHistory;
      });
    } catch (error) {
      console.error("Error fetching weather:", error);
      setError("Kota tidak ditemukan atau terjadi kesalahan pada API.");
      setWeatherForecast(null);
    } finally {
      setLoading(false);
    }
  };

  const getWeather = () => {
    fetchWeather(city, days);
  };

  // Logika untuk memuat ulang data dari Riwayat (Interaktif)
  const loadWeatherFromHistory = (cityName) => {
    setCity(cityName);
    fetchWeather(cityName, days);
  };

  const formatDate = (dateString) => {
    const options = {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    };
    return new Date(dateString).toLocaleDateString("id-ID", options);
  };

  return (
    // Background Powder Blue Aesthetic & Font Poppins
    <div
      className="min-h-screen p-4 font-sans 
                   bg-gradient-to-br from-blue-100 via-blue-50 to-blue-200 
                   text-gray-800 flex flex-col items-center justify-start"
      // Style inline ini adalah fallback untuk Poppins jika konfigurasi Tailwind gagal
      style={{ fontFamily: "Poppins, sans-serif" }}
    >
      <h1 className="text-4xl font-extrabold my-8 text-blue-700">
        ☁️ Pengecek Cuaca Harian
      </h1>

      {/* Kontainer Input */}
      <div className="mb-6 flex space-x-4 flex-wrap justify-center w-full max-w-xl p-4 bg-blue-200/70 rounded-xl shadow-lg">
        <input
          type="text"
          placeholder="Masukkan Nama kota..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="px-4 py-2 border border-blue-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 mb-2 md:mb-0 flex-1 min-w-[150px] text-gray-800"
        />

        <input
          type="number"
          placeholder="Hari (1-14)"
          value={days}
          onChange={(e) => setDays(e.target.value)}
          min="1"
          max="14"
          className="px-4 py-2 border border-blue-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-28 mb-2 md:mb-0 text-gray-800"
        />

        <button
          onClick={getWeather}
          disabled={loading}
          className="bg-blue-500 text-white px-6 py-2 rounded-md shadow-lg hover:bg-blue-600 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Memuat..." : "Cek Cuaca"}
        </button>
      </div>

      {/* Tampilkan Error/Peringatan */}
      {error && (
        <div className="text-red-700 mb-4 p-3 bg-red-200 border border-red-400 rounded-lg w-full max-w-xl text-center">
          {error}
        </div>
      )}

      {/* Tampilkan Ramalan Cuaca Harian */}
      {weatherForecast && weatherForecast.forecast.length > 0 && (
        <div className="w-full max-w-4xl mt-4">
          <h2 className="text-3xl font-bold mb-4 text-center text-blue-600">
            {weatherForecast.location.name}, {weatherForecast.location.country}
          </h2>
          <h3 className="text-xl font-semibold mb-4 border-b border-blue-300 pb-2">
            Ramalan {weatherForecast.forecast.length} Hari:
          </h3>

          {/* Menggunakan Flexbox kondisional untuk tata letak dan pemusatan */}
          <div
            className={`flex gap-4 p-2 ${
              weatherForecast.forecast.length === 1
                ? "justify-center" // Pusatkan jika hanya 1 hari
                : "flex-wrap justify-start" // Gunakan wrapping jika >1 hari
            }`}
          >
            {weatherForecast.forecast.map((day, index) => (
              <div
                key={index}
                // Lebar kartu kondisional: lebar penuh (dengan max-w-md) jika 1 hari, lebar tetap jika >1 hari
                className={`p-4 border border-blue-300 rounded-xl bg-white shadow-xl transition hover:shadow-2xl 
                    ${
                      weatherForecast.forecast.length === 1
                        ? "w-full max-w-md"
                        : "w-64 flex-shrink-0"
                    }`}
              >
                <p className="font-bold text-lg text-blue-700 mb-2 border-b border-blue-100 pb-1">
                  {formatDate(day.date)}
                </p>

                <div className="flex items-center space-x-3 mb-2">
                  {day.icon && (
                    <img
                      src={`https:${day.icon}`}
                      alt={day.description}
                      className="w-10 h-10"
                    />
                  )}
                  <div>
                    <p className="text-4xl font-extrabold text-gray-900">
                      {day.temp_c}°C
                    </p>
                    <p className="text-sm capitalize font-medium text-gray-600">
                      {day.description}
                    </p>
                  </div>
                </div>

                <div className="text-sm mt-3 space-y-1 pt-2">
                  <p>
                    Kelembapan Rata-rata:{" "}
                    <span className="font-semibold">{day.humidity}%</span>
                  </p>
                  <p>
                    Matahari Terbit:{" "}
                    <span className="font-semibold">{day.sunrise}</span>
                  </p>
                  <p>
                    Matahari Terbenam:{" "}
                    <span className="font-semibold">{day.sunset}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tampilkan Riwayat Pencarian */}
      {history.length > 0 && (
        <div className="mt-8 w-full max-w-xl p-4 bg-blue-200/70 rounded-xl shadow-lg">
          <h3 className="text-xl font-semibold mb-4 border-b border-blue-300 pb-2 text-blue-700">
            ⏱️ Riwayat Pencarian Kota:
          </h3>
          <ul className="flex flex-wrap gap-2">
            {history.map((item, index) => (
              <li
                key={index}
                onClick={() => loadWeatherFromHistory(item)}
                className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium cursor-pointer hover:bg-blue-600 transition shadow-md"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
