package app.soz

import android.media.MediaPlayer
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import java.io.File

/** Прослушивание записи: место, скорость, отдельный кусок. Место обновляет экран, вызывая tick(). */
class Player(private val f: File) {
    private var p: MediaPlayer? = null
    var on by mutableStateOf(false); private set
    var at by mutableLongStateOf(0L); private set
    var speed by mutableFloatStateOf(App.prefs.getFloat("speed", 1f)); private set
    private var stop = -1L

    private fun open(): MediaPlayer? = p ?: runCatching { MediaPlayer().apply { setDataSource(f.path); prepare(); setOnCompletionListener { on = false; at = 0; stop = -1 } } }.getOrNull()?.also { p = it }
    private fun go(m: MediaPlayer) { m.playbackParams = m.playbackParams.setSpeed(speed); if (!m.isPlaying) m.start(); on = true }
    fun toggle() { val m = open() ?: return; if (on) pause() else { stop = -1; go(m) } }
    fun pause() { p?.let { if (it.isPlaying) it.pause() }; on = false }
    /** С места; если задан конец, то только этот кусок, на обычной скорости */
    fun from(a: Long, b: Long = -1) { val m = open() ?: return; m.seekTo(a.coerceAtLeast(0), MediaPlayer.SEEK_CLOSEST); at = a.coerceAtLeast(0); stop = b; runCatching { if (b >= 0) { m.playbackParams = m.playbackParams.setSpeed(1f); m.start(); on = true } else go(m) } }
    fun seek(a: Long) { val m = open() ?: return; m.seekTo(a, MediaPlayer.SEEK_CLOSEST); at = a; stop = -1 }
    fun faster() { speed = when { speed < 1.4f -> 1.5f; speed < 1.9f -> 2f; else -> 1f }; App.prefs.edit().putFloat("speed", speed).apply(); if (on) p?.let { it.playbackParams = it.playbackParams.setSpeed(speed) } }
    fun tick() { val m = p ?: return; if (!on) return; at = runCatching { m.currentPosition.toLong() }.getOrDefault(at); if (stop in 0..at) pause() }
    fun free() { p?.release(); p = null; on = false }
}
