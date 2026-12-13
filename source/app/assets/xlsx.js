/* Minimal XLSX writer: store-only zip + inline strings. No dependencies. */
(function (global) {
  'use strict';

  var crcTable = (function () {
    var t = new Uint32Array(256), n, k, c;
    for (n = 0; n < 256; n++) {
      c = n;
      for (k = 0; k < 8; k++) { c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); }
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(buf) {
    var c = 0xFFFFFFFF, i;
    for (i = 0; i < buf.length; i++) { c = crcTable[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); }
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function utf8(str) {
    if (typeof TextEncoder !== 'undefined') { return new TextEncoder().encode(str); }
    var s = unescape(encodeURIComponent(str)), out = new Uint8Array(s.length), i;
    for (i = 0; i < s.length; i++) { out[i] = s.charCodeAt(i); }
    return out;
  }

  function zip(files) {
    var chunks = [], central = [], offset = 0, i;
    for (i = 0; i < files.length; i++) {
      var f = files[i], nameBytes = utf8(f.name), data = f.data, crc = crc32(data);
      var lh = new Uint8Array(30 + nameBytes.length), dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(6, 0x0800, true);
      dv.setUint16(8, 0, true);
      dv.setUint16(10, 0, true);
      dv.setUint16(12, 0x21, true);
      dv.setUint32(14, crc, true);
      dv.setUint32(18, data.length, true);
      dv.setUint32(22, data.length, true);
      dv.setUint16(26, nameBytes.length, true);
      dv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);

      var cd = new Uint8Array(46 + nameBytes.length), cv = new DataView(cd.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x21, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      cd.set(nameBytes, 46);

      chunks.push(lh, data);
      central.push(cd);
      offset += lh.length + data.length;
    }
    var cdSize = 0;
    for (i = 0; i < central.length; i++) { cdSize += central[i].length; }
    var end = new Uint8Array(22), ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    var all = chunks.concat(central).concat([end]);
    var total = 0;
    for (i = 0; i < all.length; i++) { total += all[i].length; }
    var out = new Uint8Array(total), p = 0;
    for (i = 0; i < all.length; i++) { out.set(all[i], p); p += all[i].length; }
    return out;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }

  /* a date cell carries its Excel serial number (days since 1899-12-30), so the file
     sorts and filters as a date instead of as text */
  function dateSerial(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) { return 0; }
    var ms = Date.UTC(+p[0], +p[1] - 1, +p[2]);
    return isFinite(ms) ? Math.round(ms / 86400000) + 25569 : 0;
  }
  var STYLE = { date: 2, money: 3, money3: 4 };

  function cellText(v) {
    if (v === null || v === undefined) { return ''; }
    if (typeof v === 'object') { return v.t === 'date' ? String(v.v) : String(v.v); }
    return String(v);
  }

  function colName(n) {
    var s = '';
    n = n + 1;
    while (n > 0) {
      var r = (n - 1) % 26;
      s = String.fromCharCode(65 + r) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function sheetXml(rows) {
    var out = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'];
    out.push('<sheetPr><outlinePr summaryBelow="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" rightToLeft="1"/></sheetViews>');
    out.push('<sheetFormatPr defaultRowHeight="16"/>');
    var widths = [];
    var r, c;
    for (r = 0; r < rows.length; r++) {
      for (c = 0; c < rows[r].length; c++) {
        var len = cellText(rows[r][c]).length;
        widths[c] = Math.min(48, Math.max(widths[c] || 10, len + 3));
      }
    }
    if (widths.length) {
      out.push('<cols>');
      for (c = 0; c < widths.length; c++) {
        out.push('<col min="' + (c + 1) + '" max="' + (c + 1) + '" width="' + widths[c] + '" customWidth="1"/>');
      }
      out.push('</cols>');
    }
    out.push('<sheetData>');
    for (r = 0; r < rows.length; r++) {
      out.push('<row r="' + (r + 1) + '">');
      for (c = 0; c < rows[r].length; c++) {
        var v = rows[r][c];
        if (v === null || v === undefined || v === '') { continue; }
        var ref = colName(c) + (r + 1);
        var bold = (r === 0 && rows.length > 1) ? ' s="1"' : '';
        if (v && typeof v === 'object' && v.t) {
          var num = v.t === 'date' ? dateSerial(v.v) : (Number(v.v) || 0);
          var st = STYLE[v.t] || 0;
          out.push('<c r="' + ref + '" s="' + st + '"><v>' + num + '</v></c>');
        } else if (typeof v === 'number' && isFinite(v)) {
          out.push('<c r="' + ref + '"' + bold + '><v>' + v + '</v></c>');
        } else {
          out.push('<c r="' + ref + '" t="inlineStr"' + bold + '><is><t xml:space="preserve">' + esc(v) + '</t></is></c>');
        }
      }
      out.push('</row>');
    }
    out.push('</sheetData>');
    out.push('</worksheet>');
    return out.join('');
  }

  function build(sheets) {
    var files = [];
    var ct = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
      '<Default Extension="xml" ContentType="application/xml"/>',
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'];
    var wb = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">',
      '<sheets>'];
    var wbRels = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'];
    var i;
    for (i = 0; i < sheets.length; i++) {
      var n = i + 1;
      ct.push('<Override PartName="/xl/worksheets/sheet' + n + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>');
      wb.push('<sheet name="' + esc(sheets[i].name.substring(0, 31)) + '" sheetId="' + n + '" r:id="rId' + n + '"/>');
      wbRels.push('<Relationship Id="rId' + n + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + n + '.xml"/>');
      files.push({ name: 'xl/worksheets/sheet' + n + '.xml', data: utf8(sheetXml(sheets[i].rows)) });
    }
    ct.push('</Types>');
    wb.push('</sheets></workbook>');
    wbRels.push('<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>');
    wbRels.push('</Relationships>');

    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<numFmts count="3">' +
      '<numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd"/>' +
      '<numFmt numFmtId="165" formatCode="#,##0.00"/>' +
      '<numFmt numFmtId="166" formatCode="#,##0.000"/>' +
      '</numFmts>' +
      '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
      '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
      '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
      '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
      '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
      '<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
      '<xf numFmtId="166" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
      '</styleSheet>';

    var rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      '</Relationships>';

    var head = [
      { name: '[Content_Types].xml', data: utf8(ct.join('')) },
      { name: '_rels/.rels', data: utf8(rootRels) },
      { name: 'xl/workbook.xml', data: utf8(wb.join('')) },
      { name: 'xl/_rels/workbook.xml.rels', data: utf8(wbRels.join('')) },
      { name: 'xl/styles.xml', data: utf8(styles) }
    ];
    return zip(head.concat(files));
  }

  function toBase64(bytes) {
    var s = '', i, chunk = 0x8000;
    for (i = 0; i < bytes.length; i += chunk) {
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return global.btoa(s);
  }

  global.KXlsx = { build: build, toBase64: toBase64 };
})(typeof window !== 'undefined' ? window : globalThis);
