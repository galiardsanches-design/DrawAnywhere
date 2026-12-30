package app.soz

import android.content.ContentProvider
import android.content.ContentValues
import android.database.Cursor
import android.database.MatrixCursor
import android.net.Uri
import android.os.ParcelFileDescriptor
import java.io.File
import java.io.FileNotFoundException

/**
 * Скачанные модели для других приложений (для «Клавиатуры»), только чтение: content://app.soz.models — список, …/giga — сам файл.
 * Имя сверяется со списком из четырёх моделей и никогда не становится путём, поэтому записи, словарь и остальные файлы отсюда не достать.
 * Запрос может прийти раньше App.onCreate, поэтому App.ctx и Model.file здесь трогать нельзя.
 */
class Models : ContentProvider() {
    override fun onCreate() = true
    private fun file(m: Model) = File(context!!.filesDir, m.path)
    /** Имя у файла появляется только после проверки суммы; размер отсекает чужой или старый файл */
    private fun ready(m: Model) = file(m).let { it.isFile && it.length() == m.size }
    private fun find(u: Uri) = u.pathSegments.singleOrNull()?.let { id -> Store.all.firstOrNull { it.id == id } }

    override fun query(u: Uri, p: Array<String>?, s: String?, a: Array<String>?, o: String?): Cursor {
        val l = if (u.pathSegments.isEmpty()) Store.all else listOfNotNull(find(u)); val v = context!!.packageManager.getPackageInfo(context!!.packageName, 0).longVersionCode
        val c = MatrixCursor(p?.filter { it in COLS }?.toTypedArray()?.ifEmpty { null } ?: COLS)
        l.forEach { m -> val r = mapOf("id" to m.id, "size" to m.size, "sha256" to m.sha, "ready" to if (ready(m)) 1 else 0, "version" to v); c.addRow(c.columnNames.map { r[it] }) }
        return c
    }

    override fun openFile(u: Uri, mode: String): ParcelFileDescriptor {
        if (mode != "r") throw SecurityException("Модели отдаются только на чтение")
        val m = find(u) ?: throw FileNotFoundException("Нет такой модели")
        if (!ready(m)) throw FileNotFoundException("Модель ${m.id} не скачана")
        return ParcelFileDescriptor.open(file(m), ParcelFileDescriptor.MODE_READ_ONLY)
    }

    override fun getType(u: Uri) = if (find(u) != null) "application/octet-stream" else null
    private fun no(): Nothing = throw UnsupportedOperationException("Модели отдаются только на чтение")
    override fun insert(u: Uri, v: ContentValues?): Uri = no()
    override fun update(u: Uri, v: ContentValues?, s: String?, a: Array<String>?): Int = no()
    override fun delete(u: Uri, s: String?, a: Array<String>?): Int = no()

    private companion object { val COLS = arrayOf("id", "size", "sha256", "ready", "version") }
}
