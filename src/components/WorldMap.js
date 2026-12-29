'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { numericToAlpha2, countryName, continentOf } from '@/lib/countries';

/**
 * World map of visits, drawn as plain SVG.
 *
 * Country outlines come from the world-atlas TopoJSON on a CDN, the same
 * pattern the scanner uses for its model file, so nothing is added to
 * package.json and nothing large is committed to the repo. The TopoJSON
 * is decoded here in about thirty lines rather than pulling in a library.
 *
 * Colour carries two things. Hue says which continent a country is in,
 * using the six colours below. Depth says how many views it has, on a
 * log scale so one dominant country does not wash out the rest. The six
 * hues were checked pairwise for separation under normal vision and
 * under simulated deuteranopia, protanopia and tritanopia. The two pale
 * ones (Asia, Oceania) have low contrast against the land grey, which is
 * why every visited country also gets an outline in its full hue, and
 * why the same figures are in the legend and the hover label.
 */

export const REGIONS = [
  { name: 'North America', colour: '#1E407C' },
  { name: 'South America', colour: '#3F8F5B' },
  { name: 'Europe', colour: '#9B5FC0' },
  { name: 'Africa', colour: '#8E2440' },
  { name: 'Asia', colour: '#E8A21A' },
  { name: 'Oceania', colour: '#6CCBD8' },
];
const REGION_COLOUR = Object.fromEntries(REGIONS.map((r) => [r.name, r.colour]));
const OTHER_COLOUR = '#6B7A8D';

const TOPO_URL =
  'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

// Drop the far south so Antarctica does not take a third of the frame.
const LAT_MAX = 84;
const LAT_MIN = -56;
const W = 1000;
const H = 460;

const LAND = '#E4E9EF';
const BORDER = '#FCFCFD';

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
function mix(from, to, t) {
  const a = hex(from);
  const b = hex(to);
  const v = a.map((x, i) => Math.round(x + (b[i] - x) * t));
  return `rgb(${v[0]},${v[1]},${v[2]})`;
}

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

  const hueFor = (code) => REGION_COLOUR[continentOf(code)] || OTHER_COLOUR;

  // 55% of the hue for a single view, rising to the full hue at the
  // busiest country.
  const fillFor = (code) => {
    const n = counts[code];
    if (!n) return LAND;
    const t = max <= 1 ? 1 : Math.log(n) / Math.log(max);
    return mix(LAND, hueFor(code), 0.55 + 0.45 * t);
  };

  const onMove = (e, code) => {
    const box = wrapRef.current?.getBoundingClientRect();
    if (!box) return;
    const x = e.clientX - box.left;
    setHover({
      code,
      views: counts[code] || 0,
      x,
      y: e.clientY - box.top,
      flip: x > box.width - 200,
    });
  };

  // Visited countries are drawn last so their outlines sit on top.
  const ordered = shapes
    ? [...shapes].sort((p, q) => (counts[p.code] ? 1 : 0) - (counts[q.code] ? 1 : 0))
    : null;

  if (failed) {
    return (
      <p className="map-note">
        The map outlines could not be loaded. The figures by continent are
        listed below.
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
        {ordered.map((s) => {
          const visited = Boolean(counts[s.code]);
          return (
            <path
              key={s.code}
              d={s.d}
              className={visited ? 'is-visited' : undefined}
              fill={fillFor(s.code)}
              stroke={visited ? hueFor(s.code) : BORDER}
              strokeWidth={visited ? 0.8 : 0.5}
              strokeLinejoin="round"
              onMouseMove={visited ? (e) => onMove(e, s.code) : undefined}
              onMouseLeave={visited ? () => setHover(null) : undefined}
            />
          );
        })}
      </svg>

      {hover && (
        <div
          className="map-tooltip"
          role="status"
          style={{
            left: hover.x,
            top: hover.y,
            transform: hover.flip ? 'translate(calc(-100% - 14px), 14px)' : 'translate(14px, 14px)',
          }}
        >
          <strong>{countryName(hover.code)}</strong>
          <span>
            {`${hover.views.toLocaleString()} view${hover.views === 1 ? '' : 's'} · ${continentOf(hover.code)}`}
          </span>
        </div>
      )}
    </div>
  );
}
