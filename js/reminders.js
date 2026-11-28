(function () {
  'use strict';
  function pad(value) { return String(value).padStart(2, '0'); }
  function toDateTime(date, time) { return `${date.replace(/-/g, '')}T${time.replace(':', '')}00`; }
  window.KhamsReminders = {
    buildICS(reminders) {
      const now = new Date();
      const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;
      const events = reminders.map((item, index) => {
        const day = item.date || new Date().toISOString().slice(0, 10);
        const start = toDateTime(day, item.time || '09:00');
        const endDate = new Date(`${day}T${item.time || '09:00'}:00`);
        endDate.setMinutes(endDate.getMinutes() + 15);
        const end = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}T${pad(endDate.getHours())}${pad(endDate.getMinutes())}00`;
        const weekdays = item.weekdays?.length ? `;BYDAY=${item.weekdays.join(',')}` : '';
        const rrule = item.frequency === 'weekly' ? `RRULE:FREQ=WEEKLY${weekdays}` : item.frequency === 'daily' ? 'RRULE:FREQ=DAILY' : '';
        return [`BEGIN:VEVENT`, `UID:khams-${Date.now()}-${index}@local`, `DTSTAMP:${stamp}`, `DTSTART:${start}`, `DTEND:${end}`, `SUMMARY:خمس - ${item.type}`, `DESCRIPTION:تذكير من منبه العافية في متجر خمس`, rrule, `END:VEVENT`].filter(Boolean).join('\r\n');
      });
      return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Khams//Wellness Reminders//AR', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR'].join('\r\n');
    }
  };
})();
