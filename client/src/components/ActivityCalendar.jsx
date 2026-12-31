import { useEffect, useMemo, useState } from 'react';
import { ACTIVITY_TRACKS, activeDatesByTrack, bandShape, monthGrid, shiftMonth } from './activityCalendar.js';
import { today } from './calendarDate.js';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const [LOGGED, ...BAR_TRACKS] = ACTIVITY_TRACKS;
const INSET = 4; // gap at the rounded ends of a run
const LOGGED_FILL = '#234360'; // solid tint of the logged colour, so overlapping edges don't show seams

const monthBtn = {
  background: 'none',
  border: 'none',
  color: '#94a3b8',
  fontSize: 20,
  fontWeight: 700,
  cursor: 'pointer',
  padding: '2px 10px',
  lineHeight: 1,
};

// Band edges: overlap the neighbouring cell by a pixel when the run continues
// (hides sub-pixel seams), inset and rounded where it starts or stops.
function bandEdges(shape, radius) {
  return {
    left: shape.joinLeft ? -1 : INSET,
    right: shape.joinRight ? -1 : INSET,
    borderTopLeftRadius: shape.joinLeft ? 0 : radius,
    borderBottomLeftRadius: shape.joinLeft ? 0 : radius,
    borderTopRightRadius: shape.joinRight ? 0 : radius,
    borderBottomRightRadius: shape.joinRight ? 0 : radius,
  };
}

export default function ActivityCalendar({ logs, selectedDate, onSelect }) {
  const [viewMonth, setViewMonth] = useState(selectedDate);
  useEffect(() => setViewMonth(selectedDate), [selectedDate]);

  const active = useMemo(() => activeDatesByTrack(logs), [logs]);
  const weeks = monthGrid(viewMonth);
  const todayDate = today();
  const monthKey = viewMonth.slice(0, 7);
  const monthLabel = new Date(`${monthKey}-01T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  });

  return (
    <div style={{ background: '#1e293b', borderRadius: 12, padding: '10px 8px 12px', marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <button type="button" aria-label="Previous month" style={monthBtn} onClick={() => setViewMonth(shiftMonth(viewMonth, -1))}>‹</button>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>{monthLabel}</span>
        <button type="button" aria-label="Next month" style={monthBtn} onClick={() => setViewMonth(shiftMonth(viewMonth, 1))}>›</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 2 }}>
        {WEEKDAYS.map((d, i) => (
          <div key={i} style={{ textAlign: 'center', fontSize: 11, color: '#64748b', fontWeight: 600 }}>{d}</div>
        ))}
      </div>

      <div role="grid" aria-label={`${monthLabel} activity`}>
        {weeks.map((week) => (
          <div key={week[0].date} role="row" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
            {week.map(({ date, inMonth }, col) => {
              const logged = bandShape(active[LOGGED.key], date, col);
              const isSelected = date === selectedDate;
              const isToday = date === todayDate;
              const done = ACTIVITY_TRACKS.filter((t) => active[t.key].has(date)).map((t) => t.label);
              return (
                <button
                  key={date}
                  type="button"
                  role="gridcell"
                  aria-selected={isSelected}
                  aria-label={`${date}${done.length ? `: ${done.join(', ')}` : ''}`}
                  onClick={() => onSelect(date)}
                  style={{
                    position: 'relative',
                    height: 48,
                    padding: 0,
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    opacity: inMonth ? 1 : 0.35,
                  }}
                >
                  {logged && (
                    <span style={{
                      position: 'absolute', top: 4, height: 26,
                      background: LOGGED_FILL,
                      ...bandEdges(logged, 13),
                    }} />
                  )}
                  <span style={{
                    position: 'absolute', top: 4, left: '50%', transform: 'translateX(-50%)',
                    width: 26, height: 26, lineHeight: '26px', borderRadius: 13,
                    fontSize: 13,
                    fontWeight: isToday || isSelected ? 700 : 500,
                    color: isSelected ? '#0f172a' : isToday ? '#38bdf8' : '#e2e8f0',
                    background: isSelected ? '#38bdf8' : 'transparent',
                  }}>
                    {Number(date.slice(8))}
                  </span>
                  {BAR_TRACKS.map((track, i) => {
                    const shape = bandShape(active[track.key], date, col);
                    return shape && (
                      <span key={track.key} style={{
                        position: 'absolute', top: 34 + i * 7, height: 5,
                        background: track.color,
                        ...bandEdges(shape, 3),
                      }} />
                    );
                  })}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 10, fontSize: 12, color: '#94a3b8' }}>
        {ACTIVITY_TRACKS.map((track) => {
          const count = [...active[track.key]].filter((d) => d.startsWith(monthKey)).length;
          return (
            <span key={track.key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{
                width: 16,
                height: track === LOGGED ? 10 : 5,
                borderRadius: 3,
                background: track === LOGGED ? LOGGED_FILL : track.color,
              }} />
              {track.label} <span style={{ color: '#64748b' }}>{count}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
