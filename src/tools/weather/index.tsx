import { useEffect, useState } from 'react'
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  LocateFixed,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Wind,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { primaryButton, secondaryButton } from '../../components/Layout'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { ApiError, requestJson } from '../../lib/api'

const CITY_KEY = 'allin1:weather:city'
const DAILY_ROWS = 7
const HOURLY_STEPS = 24

interface GeoPlace {
  name: string
  country: string
  admin1?: string
  latitude: number
  longitude: number
  timezone: string
}

interface GeoResponse {
  results: GeoPlace[]
}

interface WeatherCurrent {
  temperature: number
  apparentTemperature: number
  humidity: number
  weatherCode: number
  windSpeed: number
  isDay: boolean
}

interface WeatherDay {
  date: string
  weatherCode: number
  max: number
  min: number
  precipitation: number
}

interface WeatherHour {
  time: string
  temperature: number
  weatherCode: number
}

interface WeatherResponse {
  current: WeatherCurrent
  daily: WeatherDay[]
  hourly: WeatherHour[]
  timezone: string
}

/** Complete WMO 4677 weather-interpretation code map (every published code). */
const WEATHER_CODES: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snowfall',
  73: 'Moderate snowfall',
  75: 'Heavy snowfall',
  77: 'Snow grains',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  85: 'Slight snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
}

function conditionText(code: number): string {
  return WEATHER_CODES[code] ?? 'Unsettled'
}

function conditionIcon(code: number, isDay: boolean): LucideIcon {
  if (code === 0) return isDay ? Sun : Moon
  if (code >= 1 && code <= 2) return CloudSun
  if (code === 3) return Cloud
  if (code === 45 || code === 48) return CloudFog
  if (code >= 51 && code <= 57) return CloudDrizzle
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return CloudRain
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return CloudSnow
  if (code === 96 || code === 99) return CloudHail
  if (code === 95) return CloudLightning
  return Cloud
}

function readLastCity(): string {
  try {
    return window.localStorage.getItem(CITY_KEY) ?? ''
  } catch {
    return ''
  }
}

function writeLastCity(value: string): void {
  try {
    if (value === '') window.localStorage.removeItem(CITY_KEY)
    else window.localStorage.setItem(CITY_KEY, value)
  } catch {
    // storage unavailable (private mode etc.) — remembering is best-effort
  }
}

function formatPlace(place: GeoPlace): string {
  return [place.admin1, place.country].filter((part) => part !== undefined && part !== '').join(', ')
}

function weekdayLabel(date: string): string {
  const parsed = new Date(`${date}T00:00:00`)
  return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString(undefined, { weekday: 'short' })
}

function clockLabel(time: string): string {
  const separator = time.indexOf('T')
  return separator === -1 ? time : time.slice(separator + 1, separator + 6)
}

type Phase = 'idle' | 'loading' | 'done' | 'error'
type WeatherAction = { kind: 'city'; city: string } | { kind: 'coords'; lat: number; lon: number; label: string }

export default function WeatherPage() {
  const [city, setCity] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [matches, setMatches] = useState<GeoPlace[]>([])
  const [emptyQuery, setEmptyQuery] = useState('')
  const [forecast, setForecast] = useState<WeatherResponse | null>(null)
  const [placeLabel, setPlaceLabel] = useState('')
  const [lastAction, setLastAction] = useState<WeatherAction | null>(null)

  useEffect(() => {
    setCity(readLastCity())
  }, [])

  async function loadForecast(action: { lat: number; lon: number; label: string }): Promise<void> {
    setLastAction({ kind: 'coords', lat: action.lat, lon: action.lon, label: action.label })
    setPhase('loading')
    setErrorMessage('')
    try {
      const data = await requestJson<WeatherResponse>(`/api/weather?lat=${action.lat}&lon=${action.lon}`)
      setMatches([])
      setEmptyQuery('')
      setForecast(data)
      setPlaceLabel(action.label)
      setPhase('done')
    } catch (error) {
      setForecast(null)
      setPlaceLabel('')
      setErrorMessage(error instanceof ApiError ? error.message : 'Weather lookup failed — try again.')
      setPhase('error')
    }
  }

  async function searchCity(override?: string): Promise<void> {
    const value = (override ?? city).trim()
    if (value === '') {
      setErrorMessage('Enter a city name to search.')
      setPhase('error')
      return
    }
    setLastAction({ kind: 'city', city: value })
    setPhase('loading')
    setErrorMessage('')
    try {
      const data = await requestJson<GeoResponse>(`/api/weather?q=${encodeURIComponent(value)}`)
      const results = data.results
      if (results.length === 0) {
        setMatches([])
        setForecast(null)
        setPlaceLabel('')
        setEmptyQuery(value)
        setPhase('done')
        return
      }
      if (results.length === 1) {
        const only = results[0]
        if (only !== undefined) {
          writeLastCity(value)
          await loadForecast({ lat: only.latitude, lon: only.longitude, label: formatPlace(only) })
        }
        return
      }
      setMatches(results)
      setForecast(null)
      setPlaceLabel('')
      setPhase('done')
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : 'Weather lookup failed — try again.')
      setPhase('error')
    }
  }

  function retry(): void {
    const action = lastAction
    if (action === null) return
    if (action.kind === 'city') void searchCity(action.city)
    else void loadForecast({ lat: action.lat, lon: action.lon, label: action.label })
  }

  function locateMe(): void {
    if (!('geolocation' in navigator)) {
      setErrorMessage('Location detection is not available in this browser — search for a city instead.')
      setPhase('error')
      return
    }
    setPhase('loading')
    setErrorMessage('')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        void loadForecast({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          label: 'My location',
        })
      },
      (error) => {
        setErrorMessage(
          error.code === error.PERMISSION_DENIED
            ? 'Location permission was denied — allow it in your browser settings, or search for a city.'
            : 'Could not determine your location — search for a city instead.',
        )
        setPhase('error')
      },
      { timeout: 10000, maximumAge: 300000 },
    )
  }

  function reset(): void {
    setCity('')
    setPhase('idle')
    setErrorMessage('')
    setMatches([])
    setEmptyQuery('')
    setForecast(null)
    setPlaceLabel('')
    setLastAction(null)
    writeLastCity('')
  }

  const CurrentIcon = forecast === null ? Cloud : conditionIcon(forecast.current.weatherCode, forecast.current.isDay)

  return (
    <ToolLayout slug="weather" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <TextField
          label="City"
          value={city}
          onChange={(value) => {
            setCity(value)
            if (phase === 'error') setPhase('idle')
          }}
          placeholder="e.g. Lisbon, Tokyo, Chicago"
          hint="Geocoding + forecast via Open-Meteo through the site's edge worker. Metric units (°C, km/h)."
          onEnter={() => void searchCity()}
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void searchCity()}
            disabled={phase === 'loading'}
            className={primaryButton}
            data-testid="weather-search"
          >
            <Search size={16} aria-hidden="true" /> {phase === 'loading' ? 'Fetching…' : 'Get forecast'}
          </button>
          <button
            type="button"
            onClick={locateMe}
            disabled={phase === 'loading'}
            className={secondaryButton}
            data-testid="weather-locate"
          >
            <LocateFixed size={15} aria-hidden="true" /> Use my location
          </button>
          <button
            type="button"
            onClick={reset}
            disabled={phase === 'idle'}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
            data-testid="weather-reset"
          >
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        {phase === 'loading' ? (
          <div className="mt-5 space-y-3" data-testid="weather-loading" aria-live="polite">
            <div className="h-24 animate-pulse rounded-[12px] bg-soft" />
            <div className="h-40 animate-pulse rounded-[12px] bg-soft" />
            <div className="h-20 animate-pulse rounded-[12px] bg-soft" />
            <p className="text-xs text-muted">Fetching current conditions and forecast…</p>
          </div>
        ) : null}

        {phase === 'error' && errorMessage !== '' ? (
          <div
            role="alert"
            className="mt-5 flex flex-wrap items-center gap-3 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger"
          >
            <span className="flex-1">{errorMessage}</span>
            {lastAction !== null ? (
              <button
                type="button"
                onClick={retry}
                className="min-h-9 rounded-[8px] border border-danger px-3 text-xs font-bold text-danger transition-colors hover:bg-danger hover:text-white"
                data-testid="weather-retry"
              >
                Try again
              </button>
            ) : null}
          </div>
        ) : null}

        {phase === 'done' && matches.length > 0 ? (
          <div className="mt-5" data-testid="weather-matches">
            <p className="text-sm font-semibold text-ink">Several places match — pick one:</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {matches.map((place) => (
                <button
                  key={`${place.latitude},${place.longitude}`}
                  type="button"
                  onClick={() => void loadForecast({ lat: place.latitude, lon: place.longitude, label: formatPlace(place) })}
                  className="min-h-11 rounded-[10px] border border-line bg-soft px-3 py-2 text-left transition-colors hover:border-accent hover:text-accent"
                >
                  <span className="block text-sm font-semibold text-ink">{place.name}</span>
                  <span className="block text-xs text-muted">{formatPlace(place)}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {phase === 'done' && forecast === null && matches.length === 0 && emptyQuery !== '' ? (
          <p className="mt-5 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm text-muted" data-testid="weather-empty">
            No cities matched “{emptyQuery}”. Check the spelling or try a larger nearby city.
          </p>
        ) : null}

        {phase === 'done' && forecast !== null ? (
          <div className="mt-5">
            <section className="rounded-[12px] border border-line bg-soft p-4" data-testid="weather-current">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">{placeLabel}</p>
                  <p className="text-xs text-muted">{forecast.timezone}</p>
                </div>
                <CurrentIcon size={36} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-accent" />
              </div>
              <div className="mt-2 flex items-end gap-3">
                <p className="text-6xl font-extrabold leading-none tracking-tight tabular-nums text-ink">
                  {Math.round(forecast.current.temperature)}°
                </p>
                <div className="pb-1">
                  <p className="text-sm font-bold text-ink">{conditionText(forecast.current.weatherCode)}</p>
                  <p className="text-xs text-muted">Feels like {Math.round(forecast.current.apparentTemperature)}°C</p>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                <div className="rounded-[10px] border border-line bg-surface px-3 py-2">
                  <dt className="flex items-center gap-1.5 text-xs text-muted">
                    <Droplets size={13} aria-hidden="true" /> Humidity
                  </dt>
                  <dd className="mt-0.5 font-bold text-ink">{Math.round(forecast.current.humidity)}%</dd>
                </div>
                <div className="rounded-[10px] border border-line bg-surface px-3 py-2">
                  <dt className="flex items-center gap-1.5 text-xs text-muted">
                    <Wind size={13} aria-hidden="true" /> Wind
                  </dt>
                  <dd className="mt-0.5 font-bold text-ink">{Math.round(forecast.current.windSpeed)} km/h</dd>
                </div>
                <div className="rounded-[10px] border border-line bg-surface px-3 py-2">
                  <dt className="flex items-center gap-1.5 text-xs text-muted">
                    <CurrentIcon size={13} aria-hidden="true" /> Now
                  </dt>
                  <dd className="mt-0.5 font-bold text-ink">{forecast.current.isDay ? 'Daytime' : 'Night'}</dd>
                </div>
              </dl>
            </section>

            <section className="mt-5" data-testid="weather-daily">
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted">7-day forecast</h2>
              <ul className="mt-2 divide-y divide-line/60 rounded-[12px] border border-line">
                {forecast.daily.slice(0, DAILY_ROWS).map((day) => {
                  const DayIcon = conditionIcon(day.weatherCode, true)
                  return (
                    <li key={day.date} className="flex items-center justify-between gap-3 px-3 py-2.5">
                      <span className="w-12 shrink-0 text-sm font-semibold text-ink">{weekdayLabel(day.date)}</span>
                      <span className="flex min-w-0 flex-1 items-center gap-1.5 text-xs text-muted">
                        <DayIcon size={15} className="shrink-0 text-accent" aria-hidden="true" />
                        <span className="truncate">{conditionText(day.weatherCode)}</span>
                      </span>
                      <span className="shrink-0 text-xs text-muted">{Math.round(day.precipitation)} mm</span>
                      <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
                        {Math.round(day.max)}° <span className="font-normal text-muted">/ {Math.round(day.min)}°</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>

            <section className="mt-5" data-testid="weather-hourly">
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted">Next 24 hours</h2>
              <div className="mt-2 flex gap-2 overflow-x-auto pb-2">
                {forecast.hourly.slice(0, HOURLY_STEPS).map((hour) => {
                  const HourIcon = conditionIcon(hour.weatherCode, forecast.current.isDay)
                  return (
                    <div
                      key={hour.time}
                      className="min-w-[78px] shrink-0 rounded-[10px] border border-line bg-soft px-2 py-2 text-center"
                    >
                      <p className="text-xs font-semibold tabular-nums text-ink">{clockLabel(hour.time)}</p>
                      <HourIcon size={16} className="mx-auto mt-1 text-accent" aria-hidden="true" />
                      <p className="mt-1 text-sm font-bold tabular-nums text-ink">{Math.round(hour.temperature)}°</p>
                      <p className="mt-0.5 text-[11px] leading-tight text-muted">{conditionText(hour.weatherCode)}</p>
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
