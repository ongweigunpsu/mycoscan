'use client';

import { useEffect, useMemo, useState } from 'react';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import WorldMap from '@/components/WorldMap';
import { supabase } from '@/lib/supabase';
import { countryName, continentOf } from '@/lib/countries';

/**
 * Platform reach, for reporting.
 *
 * Everything on this page comes from the aggregate views in
 * supabase-analytics.sql. The raw visit table is not readable through
 * the API, so nothing here can be traced back to an individual visit.
 */

function Stat({ value, label, note }) {
  return (
    <div className="hstat">
      <span className="num">{value}</span>
      <span className="lbl">{label}</span>
      {note ? <span className="stat-note">{note}</span> : null}
    </div>
  );
}

function DailyChart({ days }) {
  if (!days || days.length < 2) return null;
  const W = 720;
  const H = 120;
  const max = Math.max(...days.map((d) => d.views), 1);
  const bw = Math.max(1, W / days.length - 1.5);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="daily-chart" role="img"
         aria-label={`Daily views over ${days.length} days, peak ${max}`}>
      {days.map((d, i) => {
        const h = (d.views / max) * (H - 18);
        return (
          <rect
            key={d.day}
            x={(i * W) / days.length}
            y={H - 18 - h}
            width={bw}
            height={h}
            fill="#3B6BB5"
            rx="1"
          >
            <title>{`${d.day}: ${d.views} views`}</title>
          </rect>
        );
      })}
      <line x1="0" y1={H - 18} x2={W} y2={H - 18} stroke="#D7DEE7" strokeWidth="1" />
      <text x="0" y={H - 4} className="chart-axis">{days[0].day}</text>
      <text x={W} y={H - 4} textAnchor="end" className="chart-axis">
        {days[days.length - 1].day}
      </text>
    </svg>
  );
}

export default function StatsPage() {
  const [totals, setTotals] = useState(null);
  const [byCountry, setByCountry] = useState([]);
  const [byDay, setByDay] = useState([]);
  const [byPath, setByPath] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [t, c, d, p] = await Promise.all([
          supabase.from('stats_totals').select('*').single(),
          supabase.from('stats_by_country').select('*'),
          supabase.from('stats_by_day').select('*'),
          supabase.from('stats_by_path').select('*'),
        ]);
        if (cancelled) return;
        if (t.error) throw t.error;
        setTotals(t.data);
        setByCountry(c.data || []);
        setByDay(d.data || []);
        setByPath(p.data || []);
      } catch (e) {
        if (!cancelled) setError(e.message || 'Could not load statistics.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const continents = useMemo(() => {
    const agg = {};
    for (const row of byCountry) {
      if (row.country === 'ZZ') continue;
      const r = continentOf(row.country);
      agg[r] = (agg[r] || 0) + row.views;
    }
    return Object.entries(agg).sort((a, b) => b[1] - a[1]);
  }, [byCountry]);

  const downloadCsv = () => {
    const rows = [
      ['country_code', 'country_name', 'continent', 'views', 'sessions', 'last_view'],
      ...byCountry.map((r) => [
        r.country,
        countryName(r.country),
        continentOf(r.country),
        r.views,
        r.sessions,
        r.last_view,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `mycoscan-reach-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const fmt = (n) => (n ?? 0).toLocaleString();

  return (
    <>
      <Nav />
      <div className="page">
        <div className="page-head">
          <div className="eyebrow">Platform reach</div>
          <h1>Who is using MycoScan</h1>
        </div>

        {loading && <p className="about-lede">Loading…</p>}

        {error && (
          <div className="legal-callout">
            <h3>Statistics unavailable</h3>
            <p>
              {error}. If the analytics tables have not been created yet, run
              <code> supabase-analytics.sql</code> in the Supabase SQL editor.
            </p>
          </div>
        )}

        {totals && (
          <>
            <div className="stats-row">
              <Stat value={fmt(totals.total_views)} label="Page views" />
              <Stat
                value={fmt(totals.total_sessions)}
                label="Visits"
                note="one per browser session"
              />
              <Stat value={fmt(totals.countries)} label="Countries" />
              <Stat
                value={
                  totals.first_view
                    ? new Date(totals.first_view).toISOString().slice(0, 10)
                    : '—'
                }
                label="Recording since"
              />
            </div>

            <WorldMap byCountry={byCountry} />

            {continents.length > 0 && (
              <>
                <h3 className="stats-h">By region</h3>
                <div className="continent-row">
                  {continents.map(([name, views]) => (
                    <div key={name} className="continent-cell">
                      <span className="continent-num">{fmt(views)}</span>
                      <span className="continent-name">{name}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {byDay.length > 1 && (
              <>
                <h3 className="stats-h">Daily views</h3>
                <DailyChart days={byDay} />
              </>
            )}

            <h3 className="stats-h">
              By country
              <button className="btn btn-small" onClick={downloadCsv}>
                Download CSV
              </button>
            </h3>
            <div className="stats-table-wrap">
              <table className="stats-table">
                <caption className="sr-only">Page views by country</caption>
                <thead>
                  <tr>
                    <th scope="col">Country</th>
                    <th scope="col">Region</th>
                    <th scope="col" className="num-col">Views</th>
                    <th scope="col" className="num-col">Visits</th>
                  </tr>
                </thead>
                <tbody>
                  {byCountry.map((r) => (
                    <tr key={r.country}>
                      <td>{countryName(r.country)}</td>
                      <td className="muted-col">{continentOf(r.country)}</td>
                      <td className="num-col">{fmt(r.views)}</td>
                      <td className="num-col">{fmt(r.sessions)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {byPath.length > 0 && (
              <>
                <h3 className="stats-h">By page</h3>
                <div className="stats-table-wrap">
                  <table className="stats-table">
                    <caption className="sr-only">Page views by path</caption>
                    <thead>
                      <tr>
                        <th scope="col">Page</th>
                        <th scope="col" className="num-col">Views</th>
                      </tr>
                    </thead>
                    <tbody>
                      {byPath.map((r) => (
                        <tr key={r.path}>
                          <td><code>{r.path}</code></td>
                          <td className="num-col">{fmt(r.views)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            <p className="stats-footnote">
              Counts begin when analytics were switched on, not when the
              platform launched. Obvious crawlers are excluded by user agent,
              and a visitor reloading a page counts once per browser session.
              Country is derived at the network edge; no IP address, cookie or
              cross-session identifier is stored. See the{' '}
              <a href="/privacy">Privacy Policy</a>.
            </p>
          </>
        )}
      </div>
      <Footer />
    </>
  );
}
