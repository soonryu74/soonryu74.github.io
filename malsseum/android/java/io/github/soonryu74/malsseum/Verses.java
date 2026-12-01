package io.github.soonryu74.malsseum;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.time.LocalDate;

/** 72구절과 "오늘은 몇 번째 구절인가" 계산. 처음 쓴 날이 1번이고 하루에 하나씩 넘어간다. */
final class Verses {
    static final class Verse {
        final String id, ref, text;
        Verse(String id, String ref, String text) { this.id = id; this.ref = ref; this.text = text; }
        /** a01 → "A-1" */
        String label() {
            try { return Character.toUpperCase(id.charAt(0)) + "-" + Integer.parseInt(id.substring(1)); }
            catch (Exception e) { return id; }
        }
    }

    private static Verse[] cache;
    private Verses() {}

    static synchronized Verse[] all(Context ctx) {
        if (cache != null) return cache;
        Verse[] out;
        try (InputStream in = ctx.getAssets().open("verses.json")) {
            ByteArrayOutputStream buf = new ByteArrayOutputStream();
            byte[] b = new byte[8192];
            int n;
            while ((n = in.read(b)) > 0) buf.write(b, 0, n);
            JSONArray arr = new JSONArray(buf.toString("UTF-8"));
            out = new Verse[arr.length()];
            for (int i = 0; i < out.length; i++) {
                JSONObject o = arr.getJSONObject(i);
                out[i] = new Verse(o.optString("id"), o.optString("ref"), o.optString("text"));
            }
        } catch (Exception e) {
            out = new Verse[] { new Verse("a01", "오늘의 말씀", "구절을 불러오지 못했습니다. 앱을 다시 설치해 주세요.") };
        }
        cache = out;
        return out;
    }

    private static SharedPreferences prefs(Context ctx) {
        return ctx.getApplicationContext().getSharedPreferences("mal", Context.MODE_PRIVATE);
    }

    /** 오늘의 구절 번호 (0부터) */
    static int todayIndex(Context ctx) {
        int n = all(ctx).length;
        long today = LocalDate.now().toEpochDay();
        SharedPreferences p = prefs(ctx);
        long start = p.getLong("start", Long.MIN_VALUE);
        if (start == Long.MIN_VALUE) { start = today; p.edit().putLong("start", start).apply(); }
        return (int) Math.floorMod(today - start, (long) n);
    }

    /** 오늘의 구절을 index 번째로 정한다 (내일부터는 그 다음 구절) */
    static void setTodayIndex(Context ctx, int index) {
        long today = LocalDate.now().toEpochDay();
        prefs(ctx).edit().putLong("start", today - index).apply();
    }
}
