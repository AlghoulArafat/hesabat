package com.ghoul.hesabat;

import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.graphics.pdf.PdfDocument;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextDirectionHeuristics;
import android.text.TextPaint;
import android.text.TextUtils;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.util.ArrayList;
import java.util.List;

/**
 * Draws a report spec (JSON produced by the web layer) into an A4 PDF.
 * Spec: {title, dir:"rtl"|"ltr", meta, blocks:[...]}
 * Blocks: {type:"section", title}
 *         {type:"boxes", items:[{label,value,color}]}
 *         {type:"table", cols:[{title,w,align}], rows:[[..]], footer:[..]}
 *         {type:"note", text}
 */
public class PdfReport {

    private static final float PAGE_W = 595f;
    private static final float PAGE_H = 842f;
    private static final float MARGIN = 36f;

    /* 2.15: the app's own palette, the same colours the on-screen preview uses */
    private static final int C_TEAL = 0xFF1A73E8;
    private static final int C_DARK = 0xFF152238;
    private static final int C_MUTED = 0xFF5B6F8C;
    private static final int C_LINE = 0xFFDBE7FA;
    private static final int C_ALT = 0xFFF7FAFC;
    private static final int C_SOFT = 0xFFEEF3FB;
    private static final int C_GREEN = 0xFF2E9E4F;
    private static final int C_RED = 0xFFE5484D;

    private final PdfDocument doc = new PdfDocument();
    private Canvas canvas;
    private int pageNo = 0;
    private float y;
    private boolean rtl = true;
    private String title = "";
    private String meta = "";
    private String brand = "";

    private float contentLeft, contentRight, contentW;

    private final TextPaint pTitle = new TextPaint(Paint.ANTI_ALIAS_FLAG);
    private final TextPaint pBrand = new TextPaint(Paint.ANTI_ALIAS_FLAG);
    private final TextPaint pMeta = new TextPaint(Paint.ANTI_ALIAS_FLAG);
    private final TextPaint pSection = new TextPaint(Paint.ANTI_ALIAS_FLAG);
    private final TextPaint pCell = new TextPaint(Paint.ANTI_ALIAS_FLAG);
    private final TextPaint pHead = new TextPaint(Paint.ANTI_ALIAS_FLAG);
    private final TextPaint pBold = new TextPaint(Paint.ANTI_ALIAS_FLAG);
    private final Paint pFill = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint pStroke = new Paint(Paint.ANTI_ALIAS_FLAG);

    public boolean render(File out, String specJson) {
        try {
            JSONObject spec = new JSONObject(specJson);
            title = spec.optString("title", "");
            meta = spec.optString("meta", "");
            brand = spec.optString("brand", "");
            rtl = !"ltr".equals(spec.optString("dir", "rtl"));

            Typeface reg = Typeface.create("sans-serif", Typeface.NORMAL);
            Typeface bold = Typeface.create("sans-serif", Typeface.BOLD);

            pTitle.setTypeface(bold); pTitle.setTextSize(17f); pTitle.setColor(C_DARK);
            pBrand.setTypeface(bold); pBrand.setTextSize(9.5f); pBrand.setColor(C_TEAL);
            pMeta.setTypeface(reg); pMeta.setTextSize(8.5f); pMeta.setColor(C_MUTED);
            pSection.setTypeface(bold); pSection.setTextSize(11f); pSection.setColor(C_TEAL);
            pCell.setTypeface(reg); pCell.setTextSize(8.6f); pCell.setColor(C_DARK);
            pHead.setTypeface(bold); pHead.setTextSize(8.6f); pHead.setColor(Color.WHITE);
            pBold.setTypeface(bold); pBold.setTextSize(8.6f); pBold.setColor(C_DARK);
            pStroke.setStyle(Paint.Style.STROKE);
            pStroke.setStrokeWidth(0.7f);
            pStroke.setColor(C_LINE);

            contentLeft = MARGIN;
            contentRight = PAGE_W - MARGIN;
            contentW = contentRight - contentLeft;

            newPage();
            JSONArray blocks = spec.optJSONArray("blocks");
            if (blocks != null) {
                for (int i = 0; i < blocks.length(); i++) {
                    JSONObject b = blocks.optJSONObject(i);
                    if (b == null) { continue; }
                    String type = b.optString("type", "");
                    if ("section".equals(type)) {
                        drawSection(b.optString("title", ""));
                    } else if ("boxes".equals(type)) {
                        drawBoxes(b.optJSONArray("items"));
                    } else if ("table".equals(type)) {
                        drawTable(b);
                    } else if ("note".equals(type)) {
                        drawNote(b.optString("text", ""));
                    }
                }
            }
            finishPage();

            FileOutputStream os = new FileOutputStream(out);
            try {
                doc.writeTo(os);
                os.flush();
            } finally {
                os.close();
            }
            doc.close();
            return out.length() > 0;
        } catch (Exception e) {
            try { doc.close(); } catch (Exception ignored) { }
            return false;
        }
    }

    /* ---------------- page plumbing ---------------- */

    private void newPage() {
        if (canvas != null) {
            drawPageFooter();
            doc.finishPage(currentPage);
            canvas = null;
            currentPage = null;
        }
        pageNo++;
        PdfDocument.PageInfo info = new PdfDocument.PageInfo.Builder(
                (int) PAGE_W, (int) PAGE_H, pageNo).create();
        PdfDocument.Page page = doc.startPage(info);
        canvas = page.getCanvas();
        currentPage = page;
        y = MARGIN;
        drawPageHeader();
    }

    private PdfDocument.Page currentPage;

    private void finishPage() {
        if (canvas != null) {
            drawPageFooter();
            doc.finishPage(currentPage);
            canvas = null;
            currentPage = null;
        }
    }

    private void drawPageHeader() {
        float top = y;
        float th = drawLayout(title, pTitle, contentLeft, top, contentW, Layout.Alignment.ALIGN_NORMAL, 2);
        float bh = drawLayout(brand, pBrand, contentLeft, top + th + 3, contentW, Layout.Alignment.ALIGN_NORMAL, 1);
        float mh = drawLayout(meta, pMeta, contentLeft, top + th + bh + 5, contentW, Layout.Alignment.ALIGN_NORMAL, 2);
        y = top + th + bh + mh + 11;
        pFill.setColor(C_TEAL);
        canvas.drawRect(contentLeft, y, contentRight, y + 1.4f, pFill);
        y += 11f;
    }

    private void drawPageFooter() {
        pFill.setColor(C_LINE);
        canvas.drawRect(contentLeft, PAGE_H - MARGIN + 8, contentRight, PAGE_H - MARGIN + 8.6f, pFill);
        pMeta.setTextSize(7.5f);
        String num = String.valueOf(pageNo);
        float w = pMeta.measureText(num);
        canvas.drawText(num, (PAGE_W - w) / 2f, PAGE_H - MARGIN + 20, pMeta);
        pMeta.setTextSize(8.5f);
    }

    private void ensure(float need) {
        if (y + need > PAGE_H - MARGIN - 16) {
            newPage();
        }
    }

    private int drawLayout(String text, TextPaint p, float x, float top, float w,
                           Layout.Alignment align, int maxLines) {
        if (text == null) { text = ""; }
        if (text.length() == 0) { return 0; }
        StaticLayout.Builder b = StaticLayout.Builder.obtain(text, 0, text.length(), p, Math.max(20, (int) w))
                .setAlignment(align)
                .setIncludePad(false)
                .setLineSpacing(0f, 1.12f)
                .setTextDirection(rtl ? TextDirectionHeuristics.RTL : TextDirectionHeuristics.LTR);
        if (maxLines > 0) { b.setMaxLines(maxLines); b.setEllipsize(TextUtils.TruncateAt.END); }
        StaticLayout sl = b.build();
        canvas.save();
        canvas.translate(x, top);
        sl.draw(canvas);
        canvas.restore();
        return sl.getHeight();
    }

    /* ---------------- blocks ---------------- */

    private void drawSection(String t) {
        ensure(34);
        y += 4;
        pFill.setColor(C_TEAL);
        float barX = rtl ? contentRight - 2.5f : contentLeft;
        canvas.drawRect(barX, y + 1, barX + 2.5f, y + 13, pFill);
        float w = contentW - 12;
        float tx = rtl ? (contentRight - 9 - w) : (contentLeft + 9);
        float h = drawLayout(t, pSection, tx, y, w, Layout.Alignment.ALIGN_NORMAL, 2);
        y += Math.max(h, 13) + 7;
    }

    private void drawNote(String text) {
        ensure(24);
        float h = drawLayout(text, pMeta, contentLeft, y, contentW, Layout.Alignment.ALIGN_NORMAL, 4);
        y += h + 8;
    }

    private void drawBoxes(JSONArray items) {
        if (items == null || items.length() == 0) { return; }
        List<JSONObject> list = new ArrayList<>();
        for (int i = 0; i < items.length(); i++) {
            JSONObject o = items.optJSONObject(i);
            if (o != null) { list.add(o); }
        }
        if (list.isEmpty()) { return; }
        float gap = 7f;
        int perRow = Math.max(1, (int) Math.floor((contentW + gap) / (118f + gap)));
        int idx = 0;
        while (idx < list.size()) {
            int count = Math.min(perRow, list.size() - idx);
            float bw = (contentW - gap * (count - 1)) / count;
            float bh = 34f;
            ensure(bh + 8);
            for (int k = 0; k < count; k++) {
                JSONObject o = list.get(idx + k);
                float x = rtl
                        ? contentRight - bw - k * (bw + gap)
                        : contentLeft + k * (bw + gap);
                RectF r = new RectF(x, y, x + bw, y + bh);
                pFill.setColor(0xFFFBFDFC);
                canvas.drawRoundRect(r, 5f, 5f, pFill);
                pStroke.setColor(C_LINE);
                canvas.drawRoundRect(r, 5f, 5f, pStroke);
                pMeta.setTextSize(7.6f);
                drawLayout(o.optString("label", ""), pMeta, x + 6, y + 5, bw - 12,
                        Layout.Alignment.ALIGN_NORMAL, 1);
                pBold.setTextSize(10.5f);
                String color = o.optString("color", "");
                pBold.setColor("green".equals(color) ? C_GREEN : ("red".equals(color) ? C_RED : C_DARK));
                drawLayout(o.optString("value", ""), pBold, x + 6, y + 16, bw - 12,
                        Layout.Alignment.ALIGN_NORMAL, 1);
                pBold.setColor(C_DARK);
                pMeta.setTextSize(8.5f);
            }
            y += bh + gap;
            idx += count;
        }
        y += 3;
    }

    private void drawTable(JSONObject t) {
        try {
            JSONArray cols = t.optJSONArray("cols");
            if (cols == null || cols.length() == 0) { return; }
            int n = cols.length();
            float[] frac = new float[n];
            float sum = 0;
            for (int i = 0; i < n; i++) {
                JSONObject c = cols.optJSONObject(i);
                frac[i] = (float) c.optDouble("w", 1.0 / n);
                sum += frac[i];
            }
            float[] cw = new float[n];
            float[] cx = new float[n];
            for (int i = 0; i < n; i++) { cw[i] = contentW * frac[i] / sum; }
            float cur = rtl ? contentRight : contentLeft;
            for (int i = 0; i < n; i++) {
                if (rtl) { cx[i] = cur - cw[i]; cur -= cw[i]; }
                else { cx[i] = cur; cur += cw[i]; }
            }
            String[] heads = new String[n];
            boolean[] endAlign = new boolean[n];
            for (int i = 0; i < n; i++) {
                JSONObject c = cols.optJSONObject(i);
                heads[i] = c.optString("title", "");
                endAlign[i] = "end".equals(c.optString("align", "start"));
            }

            float headH = 20f;
            ensure(headH + 22);
            drawTableHead(cx, cw, heads, headH);

            JSONArray rows = t.optJSONArray("rows");
            if (rows == null || rows.length() == 0) {
                ensure(22);
                pMeta.setTextSize(8.6f);
                drawLayout("-", pMeta, contentLeft, y + 6, contentW,
                        Layout.Alignment.ALIGN_CENTER, 1);
                y += 20;
                pMeta.setTextSize(8.5f);
            } else {
                for (int r = 0; r < rows.length(); r++) {
                    JSONArray row = rows.optJSONArray(r);
                    float rowH = rowHeight(row, n, cw);
                    if (y + rowH > PAGE_H - MARGIN - 20) {
                        newPage();
                        drawTableHead(cx, cw, heads, headH);
                    }
                    if (r % 2 == 1) {
                        pFill.setColor(C_ALT);
                        canvas.drawRect(contentLeft, y, contentRight, y + rowH, pFill);
                    }
                    for (int i = 0; i < n; i++) {
                        String cell = (row != null) ? row.optString(i, "") : "";
                        drawLayout(cell, pCell, cx[i] + 5, y + 4.5f, cw[i] - 10,
                                endAlign[i] ? Layout.Alignment.ALIGN_OPPOSITE : Layout.Alignment.ALIGN_NORMAL, 3);
                    }
                    y += rowH;
                    pStroke.setColor(C_LINE);
                    canvas.drawLine(contentLeft, y, contentRight, y, pStroke);
                }
            }

            JSONArray footer = t.optJSONArray("footer");
            if (footer != null && footer.length() > 0) {
                float rowH = rowHeight(footer, n, cw) + 2;
                ensure(rowH + 4);
                pFill.setColor(C_SOFT);
                canvas.drawRect(contentLeft, y, contentRight, y + rowH, pFill);
                pStroke.setColor(C_TEAL);
                canvas.drawLine(contentLeft, y, contentRight, y, pStroke);
                for (int i = 0; i < n; i++) {
                    String cell = footer.optString(i, "");
                    drawLayout(cell, pBold, cx[i] + 5, y + 5.5f, cw[i] - 10,
                            endAlign[i] ? Layout.Alignment.ALIGN_OPPOSITE : Layout.Alignment.ALIGN_NORMAL, 2);
                }
                y += rowH;
            }
            y += 8;
        } catch (Exception ignored) { }
    }

    private void drawTableHead(float[] cx, float[] cw, String[] heads, float headH) {
        pFill.setColor(C_TEAL);
        canvas.drawRect(contentLeft, y, contentRight, y + headH, pFill);
        for (int i = 0; i < heads.length; i++) {
            drawLayout(heads[i], pHead, cx[i] + 5, y + 5.5f, cw[i] - 10,
                    Layout.Alignment.ALIGN_NORMAL, 1);
        }
        y += headH;
    }

    private float rowHeight(JSONArray row, int n, float[] cw) {
        float max = 11f;
        if (row == null) { return max + 9f; }
        for (int i = 0; i < n; i++) {
            String cell = row.optString(i, "");
            if (cell.length() == 0) { continue; }
            StaticLayout sl = StaticLayout.Builder
                    .obtain(cell, 0, cell.length(), pCell, Math.max(20, (int) (cw[i] - 10)))
                    .setIncludePad(false)
                    .setLineSpacing(0f, 1.12f)
                    .setMaxLines(3)
                    .setEllipsize(TextUtils.TruncateAt.END)
                    .build();
            if (sl.getHeight() > max) { max = sl.getHeight(); }
        }
        return max + 9f;
    }
}
