export type SkyWeather = {
  ambient: "clear" | "cloud" | "rain" | "fog" | "snow";
  name: string;
  temperature: string;
  observed: number;
};
export function forecastUrl(latitude: number, longitude: number) {
  if (
    !Number.isFinite(latitude) ||
    Math.abs(latitude) > 90 ||
    !Number.isFinite(longitude) ||
    Math.abs(longitude) > 180
  )
    throw Error("Position incorrecte");
  return (
    "https://api.open-meteo.com/v1/forecast?latitude=" +
    latitude.toFixed(1) +
    "&longitude=" +
    longitude.toFixed(1) +
    "&current=temperature_2m,weather_code"
  );
}
export function localWeather(data: unknown, now = Date.now()): SkyWeather {
  const current = (data as { current?: { temperature_2m?: number; weather_code?: number } })?.current;
  const t = current?.temperature_2m,
    c = current?.weather_code;
  if (
    typeof t !== "number" ||
    !Number.isFinite(t) ||
    Math.abs(t) > 100 ||
    typeof c !== "number" ||
    !Number.isInteger(c) ||
    c < 0 ||
    c > 99
  )
    throw Error("Météo invalide");
  const ambient =
    c <= 1
      ? "clear"
      : c <= 3
        ? "cloud"
        : c === 45 || c === 48
          ? "fog"
          : (c >= 71 && c <= 77) || c === 85 || c === 86
            ? "snow"
            : "rain";
  const name =
    c >= 95
      ? "Orage"
      : { clear: "Clair", cloud: "Nuages", fog: "Brume", snow: "Neige", rain: "Pluie" }[ambient];
  return { ambient, temperature: Math.round(t) + "°", name, observed: now };
}
