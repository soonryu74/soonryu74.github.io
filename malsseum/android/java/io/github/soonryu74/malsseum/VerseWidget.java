package io.github.soonryu74.malsseum;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

import java.time.LocalDate;
import java.time.ZoneId;

/** 홈 화면 위젯. 자정이 지나면 다음 구절로 바뀐다. */
public class VerseWidget extends AppWidgetProvider {
    static final String ACTION_TICK = "io.github.soonryu74.malsseum.TICK";

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        updateAll(ctx);
    }

    @Override
    public void onEnabled(Context ctx) {
        updateAll(ctx);
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        super.onReceive(ctx, intent);
        String a = intent == null ? null : intent.getAction();
        if (ACTION_TICK.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a) || Intent.ACTION_TIMEZONE_CHANGED.equals(a)) {
            updateAll(ctx);
        }
    }

    @Override
    public void onDisabled(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(tick(ctx));
    }

    private static PendingIntent tick(Context ctx) {
        Intent i = new Intent(ctx, VerseWidget.class).setAction(ACTION_TICK);
        return PendingIntent.getBroadcast(ctx, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** 모든 위젯을 오늘의 구절로 다시 그리고, 다음 자정에 다시 깨어나도록 맞춘다 */
    static void updateAll(Context ctx) {
        try {
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, VerseWidget.class));
            if (ids == null || ids.length == 0) return;

            Verses.Verse[] all = Verses.all(ctx);
            int idx = Verses.todayIndex(ctx);
            Verses.Verse v = all[idx];

            RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget);
            rv.setTextViewText(R.id.w_ref, v.ref);
            rv.setTextViewText(R.id.w_text, v.text);
            rv.setTextViewText(R.id.w_foot, v.label() + " · " + (idx + 1) + "/" + all.length);
            Intent open = new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            rv.setOnClickPendingIntent(android.R.id.background,
                    PendingIntent.getActivity(ctx, 1, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
            mgr.updateAppWidget(ids, rv);

            // 다음 자정 조금 뒤 (정확한 알람 권한이 필요 없는 느슨한 알람. 한 시간마다의 정기 갱신이 뒤를 받친다)
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            if (am != null) {
                long midnight = LocalDate.now().plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli();
                am.set(AlarmManager.RTC, midnight + 5000L, tick(ctx));
            }
        } catch (Exception e) {
            android.util.Log.e("Malsseum", "widget update", e);
        }
    }
}
