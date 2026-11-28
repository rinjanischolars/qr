(function (global) {
  'use strict';

  function escapeWifi(val) {
    return String(val || '').replace(/([\\;,:"])/g, '\\$1');
  }

  function escapeVcard(val) {
    return String(val || '')
      .replace(/\\/g, '\\\\')
      .replace(/\n/g, '\\n')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,');
  }

  function formatIcalDate(dateStr) {
    if (!dateStr) return '';
    // input like "2026-12-01T09:00" -> "20261201T090000"
    var cleaned = String(dateStr).replace(/[-:]/g, '');
    if (cleaned.length === 13) cleaned += '00';
    return cleaned;
  }

  function normalizeUrl(raw) {
    var val = String(raw || '').trim();
    if (!val) return '';
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(val) && val.indexOf('.') !== -1) {
      return 'https://' + val;
    }
    return val;
  }

  function buildPayload(type, fields) {
    var f = fields || {};
    switch (type) {
      case 'url':
        return normalizeUrl(f.url);

      case 'text':
        return String(f.text || '').trim();

      case 'wifi': {
        var ssid = String(f.ssid || '').trim();
        if (!ssid) return '';
        var enc = f.encryption || 'WPA';
        var pass = enc === 'nopass' ? '' : String(f.password || '');
        var hidden = f.hidden ? 'true' : 'false';
        return 'WIFI:T:' + enc + ';S:' + escapeWifi(ssid) + ';P:' + escapeWifi(pass) + ';H:' + hidden + ';;';
      }

      case 'vcard': {
        var first = String(f.firstName || '').trim();
        var last = String(f.lastName || '').trim();
        var org = String(f.org || '').trim();
        var fullName = (first + ' ' + last).trim() || org;
        if (!fullName && !f.phone && !f.email) return '';
        var lines = [
          'BEGIN:VCARD',
          'VERSION:3.0',
          'N:' + escapeVcard(last) + ';' + escapeVcard(first) + ';;;',
          'FN:' + escapeVcard(fullName)
        ];
        if (org) lines.push('ORG:' + escapeVcard(org));
        if (f.title) lines.push('TITLE:' + escapeVcard(String(f.title).trim()));
        if (f.phone) lines.push('TEL;TYPE=CELL:' + String(f.phone).trim());
        if (f.email) lines.push('EMAIL:' + String(f.email).trim());
        if (f.website) lines.push('URL:' + normalizeUrl(f.website));
        if (f.address) lines.push('ADR;TYPE=WORK:;;' + escapeVcard(String(f.address).trim()) + ';;;;');
        lines.push('END:VCARD');
        return lines.join('\n');
      }

      case 'whatsapp': {
        var digits = String(f.waPhone || '').replace(/[^\d]/g, '');
        if (!digits) return '';
        var msg = String(f.waMessage || '').trim();
        return 'https://wa.me/' + digits + (msg ? '?text=' + encodeURIComponent(msg) : '');
      }

      case 'email': {
        var to = String(f.emailTo || '').trim();
        if (!to) return '';
        var params = [];
        if (f.emailSubject) params.push('subject=' + encodeURIComponent(String(f.emailSubject).trim()));
        if (f.emailBody) params.push('body=' + encodeURIComponent(String(f.emailBody).trim()));
        return 'mailto:' + to + (params.length ? '?' + params.join('&') : '');
      }

      case 'phone': {
        var tel = String(f.phoneNumber || '').replace(/[^\d+]/g, '');
        return tel ? 'tel:' + tel : '';
      }

      case 'sms': {
        var smsNum = String(f.smsPhone || '').replace(/[^\d+]/g, '');
        if (!smsNum) return '';
        var smsBody = String(f.smsMessage || '').trim();
        return 'SMSTO:' + smsNum + (smsBody ? ':' + smsBody : '');
      }

      case 'geo': {
        var lat = String(f.lat || '').trim();
        var lng = String(f.lng || '').trim();
        if (!lat || !lng) return '';
        return 'geo:' + lat + ',' + lng;
      }

      case 'event': {
        var title = String(f.eventTitle || '').trim();
        if (!title) return '';
        var ev = ['BEGIN:VEVENT', 'SUMMARY:' + escapeVcard(title)];
        if (f.eventLocation) ev.push('LOCATION:' + escapeVcard(String(f.eventLocation).trim()));
        if (f.eventStart) ev.push('DTSTART:' + formatIcalDate(f.eventStart));
        if (f.eventEnd) ev.push('DTEND:' + formatIcalDate(f.eventEnd));
        if (f.eventDesc) ev.push('DESCRIPTION:' + escapeVcard(String(f.eventDesc).trim()));
        ev.push('END:VEVENT');
        return ev.join('\n');
      }

      default:
        return '';
    }
  }

  global.QRPayloads = {
    buildPayload: buildPayload,
    normalizeUrl: normalizeUrl
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.QRPayloads;
  }
})(typeof window !== 'undefined' ? window : globalThis);
