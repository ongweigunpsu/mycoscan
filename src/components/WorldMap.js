'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { numericToAlpha2, countryName } from '@/lib/countries';

/**
 * Choropleth world map, drawn as plain SVG.
 *
 * Country outlines come from the world-atlas TopoJSON on a CDN, the same
 * pattern the scanner uses for its model file, so nothing is added to
 * package.json and nothing large is committed to the repo. The TopoJSON
 * is decoded here in about thirty lines rather than pulling in a library.
 *
 * Colour is one hue running light to dark, scaled by log of the visit
 * count. A single hue is the right encoding for a magnitude, and the log
 * keeps one dominant country from flattening everywhere else to white.
 */

const TOPO_URL =
  'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

// Drop the far south so Antarctica does not take a third of the frame.
const LAT_MAX = 84;
const LAT_MIN = -56;
const W = 1000;
const H = 460;

// Light to dark, single hue. Matches the site's blues.
const RAMP = ['#EAF1F9', '#C6D9EE', '#95B8DE', '#5E8FC8', '#2F63A8', '#143C72'];
const EMPTY = '#F0F2F5';

function decodeTopology(topo) {
  const [sx, sy] = topo.transform.scale;
  const [tx, ty] = topo.transform.translate;

  const arcs = topo.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map(([dx, dy]) => {
      x += dx;
      y += dy;
      return [x * sx + tx, y * sy + ty];
    });
  });

  const line = (i) => (i >= 0 ? arcs[i] : arcs[~i].slice().reverse());

  const ring = (indices) => {
    const pts = [];
    for (const i of indices) {
      const seg = line(i);
      // The first point of each arc repeats the previous arc's last point.
      pts.push(...(pts.length ? seg.slice(1) : seg));
    }
    return pts;
  };

  // No latitude clamping. Points beyond the frame fall outside the
  // viewBox and the SVG clips them, whereas clamping would flatten
  // northern Canada, Greenland and Russia into a band along the top edge.
  const project = ([lon, lat]) => [
    ((lon + 180) / 360) * W,
    ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * H,
  ];

  // Russia, Fiji and Antarctica cross the antimeridian, so consecutive
  // points can jump a full 360 degrees of longitude. Drawn straight
  // through, that smears a band across the whole map. Break the subpath
  // whenever x jumps more than half the frame and the shapes close up
  // correctly on both edges.
  const SPLIT_AT = W / 2;

  const ringToPath = (indices) => {
    const pts = ring(indices).map(project);
    if (!pts.length) return '';
    let d = '';
    let open = false;
    for (let i = 0; i < pts.length; i += 1) {
      const [x, y] = pts[i];
      const jumped = i > 0 && Math.abs(x - pts[i - 1][0]) > SPLIT_AT;
      if (!open || jumped) {
        if (open) d += 'Z';
        d += `M${x.toFixed(1)},${y.toFixed(1)}`;
        open = true;
      } else {
        d += `L${x.toFixed(1)},${y.toFixed(1)}`;
      }
    }
    return open ? `${d}Z` : d;
  };

  const toPath = (rings) => rings.map(ringToPath).join('');

  const geoms = topo.objects.countries.geometries;
  return geoms
    .map((g) => {
      const code = numericToAlpha2[String(parseInt(g.id, 10))];
      if (!code) return null;
      const d =
        g.type === 'Polygon'
          ? toPath(g.arcs)
          : g.type === 'MultiPolygon'
            ? g.arcs.map((p) => toPath(p)).join('')
            : '';
      return d ? { code, d } : null;
    })
    .filter(Boolean);
}

export default function WorldMap({ byCountry }) {
  const [shapes, setShapes] = useState(null);
  const [failed, setFailed] = useState(false);
  const [hover, setHover] = useState(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    fetch(TOPO_URL)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then((topo) => {
        if (!cancelled) setShapes(decodeTopology(topo));
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const { counts, max } = useMemo(() => {
    const c = {};
    let m = 0;
    for (const row of byCountry || []) {
      if (!row.country || row.country === 'ZZ') continue;
      c[row.country] = row.views;
      if (row.views > m) m = row.views;
    }
    return { counts: c, max: m };
  }, [byCountry]);

  const colourFor = (code) => {
    const n = counts[code];
    if (!n) return EMPTY;
    if (max <= 1) return RAMP[RAMP.length - 1];
    const t = Math.log(n) / Math.log(max);
    return RAMP[Math.min(RAMP.length - 1, 1 + Math.floor(t * (RAMP.length - 1)))];
  };

  if (failed) {
    return (
      <p className="map-note">
        The map outlines could not be loaded. The country table below still
        shows every figure.
      </p>
    );
  }

  if (!shapes) {
    return <div className="map-skeleton" aria-label="Loading map" />;
  }

  return (
    <div className="map-wrap" ref={wrapRef}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="world-map"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`World map of visits across ${Object.keys(counts).length} countries`}
      >
        <rect x="0" y="0" width={W} height={H} fill="transparent" />
        {shapes.map((s) => (
          <path
            key={s.code}
            d={s.d}
            fill={colourFor(s.code)}
            stroke="#FFFFFF"
            strokeWidth="0.5"
            onMouseEnter={() =>
              setHover({ code: s.code, views: counts[s.code] || 0 })
            }
            onMouseLeave={() => setHover(null)}
          />
        ))}
      </svg>

      {hover && (
        <div className="map-tooltip" role="status">
          <strong>{countryName(hover.code)}</strong>
          <span>
            {hover.views === 0
              ? 'no visits yet'
              : `${hover.views.toLocaleString()} view${hover.views === 1 ? '' : 's'}`}
          </span>
        </div>
      )}

      <div className="map-legend">
        <span className="map-legend-label">Fewer</span>
        {RAMP.map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
        <span className="map-legend-label">More</span>
      </div>
    </div>
  );
}
