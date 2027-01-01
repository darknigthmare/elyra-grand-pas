package fr.elyra.grandpas

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import java.text.NumberFormat
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale
import org.json.JSONObject

/** The widget only reads the small, explicitly enabled snapshot of the local game. */
class TrailWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        update(context, manager, ids)
    }

    companion object {
        private const val prefs = "elyra.widget"
        private const val key = "trail"
        private val dayFormat = DateTimeFormatter.ofPattern("dd MMM", Locale.FRANCE)

        fun receive(context: Context, message: JSONObject) {
            val storage = context.getSharedPreferences(prefs, Context.MODE_PRIVATE)
            if (message.optBoolean("clear")) {
                if (!storage.contains(key)) return
                storage.edit().remove(key).apply()
            } else {
                if (message.length() != 7 || message.toString().length > 512 ||
                    message.opt("detected") !is Boolean || message.opt("place") !is String ||
                    message.opt("next") !is String) return
                if (message.optLong("steps", -1) < 0 || message.optLong("remaining", -1) < 0 ||
                    message.optInt("goal") !in 100..50000 ||
                    runCatching { LocalDate.parse(message.optString("day")) }.isFailure) return
                storage.edit().putString(key, message.toString()).apply()
            }
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, TrailWidget::class.java))
            update(context, manager, ids)
        }

        private fun update(context: Context, manager: AppWidgetManager, ids: IntArray) {
            if (ids.isEmpty()) return
            val v = RemoteViews(context.packageName, R.layout.trail_widget)
            val raw = context.getSharedPreferences(prefs, Context.MODE_PRIVATE).getString(key, null)
            val data = raw?.let { runCatching { JSONObject(it) }.getOrNull() }
            val date = data?.let { runCatching { LocalDate.parse(it.getString("day")) }.getOrNull() }
            if (data != null && date != null) {
                val numbers = NumberFormat.getIntegerInstance(Locale.FRANCE)
                val steps = data.optLong("steps")
                val goal = data.optLong("goal").coerceAtLeast(1)
                val mode = if (data.optBoolean("detected")) "détectés" else "en jeu"
                val distance = data.optLong("remaining")
                val whenNext = if (distance == 0L) "Disponible" else "Dans ${numbers.format(distance)} pas"
                v.setTextViewText(R.id.widget_caption, "${date.format(dayFormat)} · Pas $mode")
                v.setTextViewText(R.id.widget_steps, "${numbers.format(steps)} / ${numbers.format(goal)}")
                v.setTextViewText(R.id.widget_discovery, data.optString("next"))
                v.setTextViewText(R.id.widget_distance,
                    if (date == LocalDate.now()) whenNext else "Ouvrir pour actualiser")
                v.setProgressBar(R.id.widget_track, 100, (steps.coerceIn(0L, goal) * 100 / goal).toInt(), false)
            } else {
                v.setTextViewText(R.id.widget_caption, "Le sentier vous attend")
                v.setTextViewText(R.id.widget_steps, "Élyra")
                v.setTextViewText(R.id.widget_discovery, "Activer dans Aventures")
                v.setTextViewText(R.id.widget_distance, "Widget de marche")
                v.setProgressBar(R.id.widget_track, 100, 0, false)
            }
            val open = Intent(context, GameActivity::class.java)
                .setAction(Intent.ACTION_MAIN)
                .addCategory(Intent.CATEGORY_LAUNCHER)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            v.setOnClickPendingIntent(R.id.widget_panel, PendingIntent.getActivity(context, 0, open,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
            manager.updateAppWidget(ids, v)
        }
    }
}
