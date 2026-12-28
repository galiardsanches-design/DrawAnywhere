package app.soz

import android.app.Activity
import android.content.ContentProvider
import android.content.ContentValues
import android.content.Intent
import android.database.MatrixCursor
import android.net.Uri
import android.os.Bundle
import android.os.ParcelFileDescriptor
import android.provider.OpenableColumns
import android.view.inputmethod.InputMethodManager
import android.widget.EditText
import kotlin.concurrent.thread

/** Чужое приложение: отдаёт файл целиком (…/0/имя) или медленно, как из облака (…/секунды/имя). */
class SlowProvider : ContentProvider() {
    override fun onCreate() = true
    override fun getType(u: Uri) = if (u.lastPathSegment!!.endsWith("ogg")) "audio/ogg" else "audio/mp4"
    override fun query(u: Uri, p: Array<String>?, s: String?, a: Array<String>?, o: String?) = MatrixCursor(arrayOf(OpenableColumns.DISPLAY_NAME)).apply { addRow(arrayOf(u.lastPathSegment)) }
    override fun openFile(u: Uri, m: String): ParcelFileDescriptor {
        val (r, w) = ParcelFileDescriptor.createPipe(); val sec = u.pathSegments[0].toInt(); val d = context!!.assets.open(u.lastPathSegment!!).readBytes()
        thread { runCatching { ParcelFileDescriptor.AutoCloseOutputStream(w).use { o -> val k = maxOf(1, sec * 10); val part = d.size / k + 1; var i = 0; while (i < d.size) { val n = minOf(part, d.size - i); o.write(d, i, n); o.flush(); i += n; if (sec > 0) Thread.sleep(100) } } } }
        return r
    }
    override fun insert(u: Uri, v: ContentValues?) = null
    override fun delete(u: Uri, s: String?, a: Array<String>?) = 0
    override fun update(u: Uri, v: ContentValues?, s: String?, a: Array<String>?) = 0
}

/** Чужое приложение с полем ввода; с параметром share отправляет запись в «Сөз», как WhatsApp */
class FieldActivity : Activity() {
    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        intent.getStringExtra("share")?.let {
            startActivity(Intent(Intent.ACTION_SEND).setClassName("app.soz", "app.soz.MainActivity").setType("audio/ogg; codecs=opus").putExtra(Intent.EXTRA_STREAM, Uri.parse("content://app.soz.slow/$it")).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)); finish(); return
        }
        val e = EditText(this).apply { setText(""); textSize = 20f; contentDescription = "field"; minLines = 4 }; setContentView(e); e.requestFocus()
        window.setSoftInputMode(5); e.postDelayed({ getSystemService(InputMethodManager::class.java).showSoftInput(e, 0) }, 800)
    }
}
