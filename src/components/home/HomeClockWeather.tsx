"use client";

import { useEffect, useState } from "react";
import { IconBolt, IconCloud, IconCloudFog, IconCloudRain, IconCloudSnow, IconMoon, IconSun } from "@tabler/icons-react";
import { mirror } from "@/lib/homeTheme";
import type { WeatherData } from "@/lib/weather";

const icons = {
  "☀️": IconSun, "🌙": IconMoon, "⛅": IconCloud, "🌤️": IconCloud,
  "☁️": IconCloud, "🌧️": IconCloudRain, "🌦️": IconCloudRain,
  "⛈️": IconBolt, "❄️": IconCloudSnow, "🌫️": IconCloudFog,
};
const timeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Seoul", hour: "numeric", minute: "2-digit", hour12: true,
});
const dateFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "long",
});

export function HomeClockWeather({ nowIso, weather }: { nowIso: string; weather: WeatherData | null }) {
  const [now, setNow] = useState(() => new Date(nowIso));
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const WeatherIcon = icons[weather?.icon as keyof typeof icons] ?? IconCloud;

  return (
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 sm:gap-y-3">
      <time dateTime={now.toISOString()} className={`whitespace-nowrap text-[clamp(2rem,8vw,3rem)] font-light leading-none tracking-tight tabular-nums ${mirror.primary}`}>
        {timeFormat.format(now)}
      </time>
      <WeatherIcon aria-hidden className={`h-9 w-9 justify-self-end sm:h-12 sm:w-12 ${mirror.primary}`} stroke={1.3} />
      <span className={`text-sm sm:text-lg ${mirror.secondary}`}>{dateFormat.format(now)}</span>
      <span className={`whitespace-nowrap text-right text-sm sm:text-lg ${mirror.secondary}`}>
        {weather ? `${weather.description} · ${weather.tempC}°C` : "날씨 정보 없음"}
      </span>
    </header>
  );
}
