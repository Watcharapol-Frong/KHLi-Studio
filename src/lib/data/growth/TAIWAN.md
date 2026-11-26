# Taiwan GDP per capita — not included

WDI does not publish `NY.GDP.PCAP.KD` (or any standard country series) for Taiwan.

Checked on 2026-11-26 (Asia/Bangkok) against the World Bank API:

- `https://api.worldbank.org/v2/country/TWN/indicator/NY.GDP.PCAP.KD?format=json&per_page=100` — total 0
- Country codes `TWN` and `TW` likewise return no series
- The WDI country list in this API response does not include Taiwan / Taipei / Taiwan, China

A comparable faint comparison line would need the same indicator, units, and base year as Thailand and Korea (GDP per capita, constant 2015 US$). Other well-known sources (IMF WEO, Penn World Table, National Statistics ROC) exist, but they are a different methodology and must not be drawn on the same axis as WDI `NY.GDP.PCAP.KD`. Do not invent or transcribe values from World Bank report Figure 1.4 (a PPP, 2011-dollar chart).

For this draft: skip Taiwan data. Korea is available in `korea_gdppc.csv` on the same WDI series.
