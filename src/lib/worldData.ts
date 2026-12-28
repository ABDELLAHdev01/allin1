export type Continent = 'Africa' | 'Asia' | 'Europe' | 'North America' | 'South America' | 'Oceania'

export interface Country {
  name: string
  /** ISO 3166-1 alpha-2, used to render the emoji flag without any image fetches. */
  code: string
  continent: Continent
  capital: string
}

export const CONTINENTS: Continent[] = ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania']

export function flagEmoji(code: string): string {
  return code
    .toUpperCase()
    .split('')
    .map((char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
    .join('')
}

export const COUNTRIES: Country[] = [
  { name: 'France', code: 'FR', continent: 'Europe', capital: 'Paris' },
  { name: 'Germany', code: 'DE', continent: 'Europe', capital: 'Berlin' },
  { name: 'Italy', code: 'IT', continent: 'Europe', capital: 'Rome' },
  { name: 'Spain', code: 'ES', continent: 'Europe', capital: 'Madrid' },
  { name: 'Portugal', code: 'PT', continent: 'Europe', capital: 'Lisbon' },
  { name: 'United Kingdom', code: 'GB', continent: 'Europe', capital: 'London' },
  { name: 'Ireland', code: 'IE', continent: 'Europe', capital: 'Dublin' },
  { name: 'Netherlands', code: 'NL', continent: 'Europe', capital: 'Amsterdam' },
  { name: 'Belgium', code: 'BE', continent: 'Europe', capital: 'Brussels' },
  { name: 'Switzerland', code: 'CH', continent: 'Europe', capital: 'Bern' },
  { name: 'Austria', code: 'AT', continent: 'Europe', capital: 'Vienna' },
  { name: 'Poland', code: 'PL', continent: 'Europe', capital: 'Warsaw' },
  { name: 'Czechia', code: 'CZ', continent: 'Europe', capital: 'Prague' },
  { name: 'Greece', code: 'GR', continent: 'Europe', capital: 'Athens' },
  { name: 'Sweden', code: 'SE', continent: 'Europe', capital: 'Stockholm' },
  { name: 'Norway', code: 'NO', continent: 'Europe', capital: 'Oslo' },
  { name: 'Denmark', code: 'DK', continent: 'Europe', capital: 'Copenhagen' },
  { name: 'Finland', code: 'FI', continent: 'Europe', capital: 'Helsinki' },
  { name: 'Iceland', code: 'IS', continent: 'Europe', capital: 'Reykjavik' },
  { name: 'Hungary', code: 'HU', continent: 'Europe', capital: 'Budapest' },
  { name: 'Romania', code: 'RO', continent: 'Europe', capital: 'Bucharest' },
  { name: 'Ukraine', code: 'UA', continent: 'Europe', capital: 'Kyiv' },
  { name: 'Croatia', code: 'HR', continent: 'Europe', capital: 'Zagreb' },
  { name: 'Serbia', code: 'RS', continent: 'Europe', capital: 'Belgrade' },
  { name: 'Bulgaria', code: 'BG', continent: 'Europe', capital: 'Sofia' },
  { name: 'Turkey', code: 'TR', continent: 'Europe', capital: 'Ankara' },
  { name: 'Japan', code: 'JP', continent: 'Asia', capital: 'Tokyo' },
  { name: 'China', code: 'CN', continent: 'Asia', capital: 'Beijing' },
  { name: 'South Korea', code: 'KR', continent: 'Asia', capital: 'Seoul' },
  { name: 'India', code: 'IN', continent: 'Asia', capital: 'New Delhi' },
  { name: 'Pakistan', code: 'PK', continent: 'Asia', capital: 'Islamabad' },
  { name: 'Indonesia', code: 'ID', continent: 'Asia', capital: 'Jakarta' },
  { name: 'Thailand', code: 'TH', continent: 'Asia', capital: 'Bangkok' },
  { name: 'Vietnam', code: 'VN', continent: 'Asia', capital: 'Hanoi' },
  { name: 'Philippines', code: 'PH', continent: 'Asia', capital: 'Manila' },
  { name: 'Malaysia', code: 'MY', continent: 'Asia', capital: 'Kuala Lumpur' },
  { name: 'Singapore', code: 'SG', continent: 'Asia', capital: 'Singapore' },
  { name: 'Nepal', code: 'NP', continent: 'Asia', capital: 'Kathmandu' },
  { name: 'Bangladesh', code: 'BD', continent: 'Asia', capital: 'Dhaka' },
  { name: 'Sri Lanka', code: 'LK', continent: 'Asia', capital: 'Sri Jayawardenepura Kotte' },
  { name: 'Mongolia', code: 'MN', continent: 'Asia', capital: 'Ulaanbaatar' },
  { name: 'Kazakhstan', code: 'KZ', continent: 'Asia', capital: 'Astana' },
  { name: 'Saudi Arabia', code: 'SA', continent: 'Asia', capital: 'Riyadh' },
  { name: 'United Arab Emirates', code: 'AE', continent: 'Asia', capital: 'Abu Dhabi' },
  { name: 'Israel', code: 'IL', continent: 'Asia', capital: 'Jerusalem' },
  { name: 'Iran', code: 'IR', continent: 'Asia', capital: 'Tehran' },
  { name: 'Iraq', code: 'IQ', continent: 'Asia', capital: 'Baghdad' },
  { name: 'Jordan', code: 'JO', continent: 'Asia', capital: 'Amman' },
  { name: 'Lebanon', code: 'LB', continent: 'Asia', capital: 'Beirut' },
  { name: 'Qatar', code: 'QA', continent: 'Asia', capital: 'Doha' },
  { name: 'Egypt', code: 'EG', continent: 'Africa', capital: 'Cairo' },
  { name: 'Morocco', code: 'MA', continent: 'Africa', capital: 'Rabat' },
  { name: 'Algeria', code: 'DZ', continent: 'Africa', capital: 'Algiers' },
  { name: 'Tunisia', code: 'TN', continent: 'Africa', capital: 'Tunis' },
  { name: 'Libya', code: 'LY', continent: 'Africa', capital: 'Tripoli' },
  { name: 'Nigeria', code: 'NG', continent: 'Africa', capital: 'Abuja' },
  { name: 'Ghana', code: 'GH', continent: 'Africa', capital: 'Accra' },
  { name: 'Senegal', code: 'SN', continent: 'Africa', capital: 'Dakar' },
  { name: 'Kenya', code: 'KE', continent: 'Africa', capital: 'Nairobi' },
  { name: 'Ethiopia', code: 'ET', continent: 'Africa', capital: 'Addis Ababa' },
  { name: 'Tanzania', code: 'TZ', continent: 'Africa', capital: 'Dodoma' },
  { name: 'Uganda', code: 'UG', continent: 'Africa', capital: 'Kampala' },
  { name: 'Rwanda', code: 'RW', continent: 'Africa', capital: 'Kigali' },
  { name: 'South Africa', code: 'ZA', continent: 'Africa', capital: 'Pretoria' },
  { name: 'Zimbabwe', code: 'ZW', continent: 'Africa', capital: 'Harare' },
  { name: 'Zambia', code: 'ZM', continent: 'Africa', capital: 'Lusaka' },
  { name: 'Botswana', code: 'BW', continent: 'Africa', capital: 'Gaborone' },
  { name: 'Namibia', code: 'NA', continent: 'Africa', capital: 'Windhoek' },
  { name: 'Angola', code: 'AO', continent: 'Africa', capital: 'Luanda' },
  { name: 'Mozambique', code: 'MZ', continent: 'Africa', capital: 'Maputo' },
  { name: 'Ivory Coast', code: 'CI', continent: 'Africa', capital: 'Yamoussoukro' },
  { name: 'Cameroon', code: 'CM', continent: 'Africa', capital: 'Yaounde' },
  { name: 'United States', code: 'US', continent: 'North America', capital: 'Washington, D.C.' },
  { name: 'Canada', code: 'CA', continent: 'North America', capital: 'Ottawa' },
  { name: 'Mexico', code: 'MX', continent: 'North America', capital: 'Mexico City' },
  { name: 'Guatemala', code: 'GT', continent: 'North America', capital: 'Guatemala City' },
  { name: 'Honduras', code: 'HN', continent: 'North America', capital: 'Tegucigalpa' },
  { name: 'Costa Rica', code: 'CR', continent: 'North America', capital: 'San Jose' },
  { name: 'Panama', code: 'PA', continent: 'North America', capital: 'Panama City' },
  { name: 'Cuba', code: 'CU', continent: 'North America', capital: 'Havana' },
  { name: 'Jamaica', code: 'JM', continent: 'North America', capital: 'Kingston' },
  { name: 'Brazil', code: 'BR', continent: 'South America', capital: 'Brasilia' },
  { name: 'Argentina', code: 'AR', continent: 'South America', capital: 'Buenos Aires' },
  { name: 'Chile', code: 'CL', continent: 'South America', capital: 'Santiago' },
  { name: 'Uruguay', code: 'UY', continent: 'South America', capital: 'Montevideo' },
  { name: 'Paraguay', code: 'PY', continent: 'South America', capital: 'Asuncion' },
  { name: 'Bolivia', code: 'BO', continent: 'South America', capital: 'Sucre' },
  { name: 'Peru', code: 'PE', continent: 'South America', capital: 'Lima' },
  { name: 'Colombia', code: 'CO', continent: 'South America', capital: 'Bogota' },
  { name: 'Venezuela', code: 'VE', continent: 'South America', capital: 'Caracas' },
  { name: 'Ecuador', code: 'EC', continent: 'South America', capital: 'Quito' },
  { name: 'Australia', code: 'AU', continent: 'Oceania', capital: 'Canberra' },
  { name: 'New Zealand', code: 'NZ', continent: 'Oceania', capital: 'Wellington' },
  { name: 'Fiji', code: 'FJ', continent: 'Oceania', capital: 'Suva' },
  { name: 'Papua New Guinea', code: 'PG', continent: 'Oceania', capital: 'Port Moresby' },
]

export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
  }
  return copy
}

export function pickWrongAnswer(correct: string, pool: readonly string[], count: number): string[] {
  return shuffle(pool.filter((value) => value !== correct)).slice(0, count)
}
