/* Things that happen at a set time (leave at 10, breakfast around 11, airport at 1).
   They live on the calendar as fixed blocks. To-dos without a time stay on the list and get fitted around them. */
import { all, get, today, addDays, mins, clock } from './core.js';
export const APPT_C = '#ff8fc3';
export const apptsOn = (d = today(), area) => all('appt').filter(a => a.date === d && (!area || (a.area || 'me') === area)).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
export const apptWhen = a => a.time ? (a.about ? 'Around ' : '') + clock(a.time) + (a.end && a.end > a.time ? ' to ' + clock(a.end) : '') : 'Any time';
/* how long it holds the day: until its end, or half an hour */
export const apptLen = a => a.end && mins(a.end) > mins(a.time) ? mins(a.end) - mins(a.time) : 30;
export const soonAppts = (days = 14, area) => all('appt').filter(a => !a.done && a.date > today() && a.date <= addDays(today(), days) && (!area || (a.area || 'me') === area)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
/* as blocks for the day plan, beside calendar events */
export const apptItems = d => apptsOn(d).filter(a => a.time).map(a => ({ i: 'a:' + a.id, k: 'appt', ref: a.id, t: a.t, s: mins(a.time), m: apptLen(a), color: APPT_C, ...(a.done ? { done: a.doneAt || 1 } : {}) }));
export const isFixed = b => b.k === 'ev' || b.k === 'appt';
export const apptOf = id => get('appt', id);
