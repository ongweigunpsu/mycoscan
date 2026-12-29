'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import WorldMap, { REGIONS } from '@/components/WorldMap';
import { supabase } from '@/lib/supabase';
import { countryName, continentOf } from '@/lib/countries';

/**
 * Platform reach: headline figures, world map, and a total per continent.
 *
 * Used on the home page and on /stats. Everything comes from the
 * aggregate views in supabase-analytics.sql. The raw visit table is not
 * readable through the API, so nothing here traces back to one visit.
 *
 * `detail` adds the method note and the CSV downloads, for /stats.
 */

const fmt = (n) => (n ?? 0).toLocaleString('en-US');

function download(name, rows) {
  const csv = rows
    .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Reach({ headingLevel = 2, detail = false }) {
  const [totals, setTotals] = useState(null);
  const [byCountry, setByCountry] = useState([]);
  const [byDay, setByDay] = useState([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [t, c, d] = await Promise.all([
          supabase.from('stats_totals').select('*').single(),
          supabase.from('stats_by_country').select('*'),
          detail ? supabase.from('stats_by_day').select('*') : Promise.resolve({ data: [] }),
        ]);
        if (cancelled) return;
        if (t.error) throw t.error;
        setTotals(t.data);
        setByCountry(c.data || []);
        setByDay(d.data || []);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [detail]);

  const regions = useMemo(() => {
    const agg = Object.fromEntries(REGIONS.map((r) => [r.name, { views: 0, countries: 0 }]));
    for (const row of byCountry) {
      const r = agg[continentOf(row.country)];
      if (!r) continue;
      r.views += row.views;
      r.countries += 1;
    }
    return REGIONS.map((r) => ({ ...r, ...agg[r.name] }));
  }, [byCountry]);

  const continentsReached = regions.filter((r) => r.views > 0).length;
  const ready = Boolean(totals);
  const show = (n) => (ready ? fmt(n) : '\u2013');

  const since = totals?.first_view
    ? new Date(totals.first_view).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
      })
    : null;

  const Heading = `h${headingLevel}`;

  const countryCsv = () =>
    download('mycoscan-reach-by-country', [
      ['country_code', 'country_name', 'continent', 'views', 'visits', 'last_view_utc'],
      ...byCountry.map((r) => [
        r.country, countryName(r.country), continentOf(r.country), r.views, r.sessions, r.last_view,
      ]),
    ]);

  const dayCsv = () =>
    download('mycoscan-reach-by-day', [
      ['day_utc', 'views', 'visits'],
      ...byDay.map((r) => [r.day, r.views, r.sessions]),
    ]);

  return (
    <section className="reach" aria-labelledby="reach-title">
      <div className="reach-inner">
        <div className="reach-head">
          <div>
            <Heading className="reach-title" id="reach-title">Platform reach</Heading>
            <p className="reach-sub">
              Where MycoScan is being opened. Countries with at least one visit
              are coloured by continent, and a deeper colour means more views.
            </p>
          </div>
          {since && <p className="reach-since">Counted since {since}</p>}
        </div>

        {failed ? (
          <p className="reach-error">
            The visit figures could not be loaded just now. Reload the page to try again.
          </p>
        ) : (
          <>
            <div className="reach-band">
              <div className="reach-stat">
                <span className="reach-num">{show(totals?.total_views)}</span>
                <span className="reach-lbl">Page views</span>
                <span className="reach-note">Every page opened</span>
              </div>
              <div className="reach-stat">
                <span className="reach-num">{show(totals?.total_sessions)}</span>
                <span className="reach-lbl">Visits</span>
                <span className="reach-note">One per browser session</span>
              </div>
              <div className="reach-stat">
                <span className="reach-num">{show(totals?.countries)}</span>
                <span className="reach-lbl">Countries</span>
                <span className="reach-note">With at least one visit</span>
              </div>
              <div className="reach-stat">
                <span className="reach-num">{ready ? continentsReached : '\u2013'}</span>
                <span className="reach-lbl">Continents</span>
                <span className="reach-note">Of six</span>
              </div>
            </div>

            <div className="reach-map">
              <WorldMap byCountry={byCountry} />
            </div>

            <div className="reach-regions">
              {regions.map((r) => (
                <div key={r.name} className={`reach-region${r.views ? '' : ' is-empty'}`}>
                  <span className="reach-region-name">
                    <i className="reach-swatch" style={{ background: r.colour }} aria-hidden="true" />
                    {r.name}
                  </span>
                  <span className="reach-region-num">{show(r.views)}</span>
                  <span className="reach-region-note">
                    {r.countries === 1 ? '1 country' : `${r.countries} countries`}
                  </span>
                </div>
              ))}
            </div>

            <div className="reach-foot">
              {detail ? (
                <>
                  <p>
                    Counts begin on the date above, not at launch. Known crawlers are
                    excluded, and reloading a page does not add a visit. Country is
                    worked out at the network edge. No IP address or cookie is stored.
                    See the <Link href="/privacy">Privacy Policy</Link>.
                  </p>
                  <div className="reach-actions">
                    <button className="btn-small" onClick={countryCsv} disabled={!ready}>
                      Download by country (CSV)
                    </button>
                    <button className="btn-small" onClick={dayCsv} disabled={!ready}>
                      Download by day (CSV)
                    </button>
                  </div>
                </>
              ) : (
                <p>
                  No IP address or cookie is stored.{' '}
                  <Link href="/stats">How visits are counted</Link>
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
