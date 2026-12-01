package io.github.soonryu74.malsseum;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;

/** 앱 화면: 오늘의 구절 보기, 앞뒤로 넘겨 보기, 위젯 추가. */
public class MainActivity extends Activity {
    private Verses.Verse[] all;
    private int shown;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setContentView(R.layout.main);
        all = Verses.all(this);
        shown = Verses.todayIndex(this);

        findViewById(R.id.b_prev).setOnClickListener(v -> { shown = Math.floorMod(shown - 1, all.length); render(); });
        findViewById(R.id.b_next).setOnClickListener(v -> { shown = Math.floorMod(shown + 1, all.length); render(); });
        findViewById(R.id.b_today).setOnClickListener(v -> { shown = Verses.todayIndex(this); render(); });
        findViewById(R.id.b_set).setOnClickListener(v -> {
            Verses.setTodayIndex(this, shown);
            VerseWidget.updateAll(this);
            render();
            Toast.makeText(this, "오늘의 말씀을 바꿨습니다. 내일부터 다음 구절로 이어집니다.", Toast.LENGTH_LONG).show();
        });
        findViewById(R.id.b_pin).setOnClickListener(v -> pin());
    }

    @Override
    protected void onResume() {
        super.onResume();
        shown = Verses.todayIndex(this);
        render();
        VerseWidget.updateAll(this);
    }

    private void render() {
        int today = Verses.todayIndex(this);
        Verses.Verse v = all[shown];
        boolean isToday = shown == today;
        ((TextView) findViewById(R.id.m_label)).setText(isToday ? "오늘의 말씀" : "미리 보기");
        ((TextView) findViewById(R.id.m_ref)).setText(v.ref);
        ((TextView) findViewById(R.id.m_text)).setText(v.text);
        ((TextView) findViewById(R.id.m_foot)).setText(v.label() + " · " + (shown + 1) + "/" + all.length);
        ((Button) findViewById(R.id.b_set)).setVisibility(isToday ? View.GONE : View.VISIBLE);
    }

    private void pin() {
        try {
            AppWidgetManager mgr = AppWidgetManager.getInstance(this);
            if (mgr.isRequestPinAppWidgetSupported()
                    && mgr.requestPinAppWidget(new ComponentName(this, VerseWidget.class), null, null)) return;
        } catch (Exception ignored) { }
        Toast.makeText(this, "홈 화면 빈 곳을 길게 눌러 ‘위젯’에서 ‘오늘의 말씀’을 추가해 주세요.", Toast.LENGTH_LONG).show();
    }
}
