package app.soz

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.inputmethodservice.InputMethodService
import android.os.Handler
import android.os.Looper
import android.text.InputType
import android.view.KeyEvent
import android.view.View
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.savedstate.SavedStateRegistry
import androidx.savedstate.SavedStateRegistryController
import androidx.savedstate.SavedStateRegistryOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner

/** Клавиатура из одной кнопки: говоришь, текст появляется в поле любого приложения. */
class DictIme : InputMethodService(), LifecycleOwner, SavedStateRegistryOwner {
    private val life = LifecycleRegistry(this); private val saved = SavedStateRegistryController.create(this)
    override val lifecycle: Lifecycle get() = life
    override val savedStateRegistry: SavedStateRegistry get() = saved.savedStateRegistry
    private val ui = Handler(Looper.getMainLooper())

    private var d: Dictation? = null
    private var turn = 0
    private var on by mutableStateOf(false)
    private var hint by mutableStateOf("Коснись и говори")
    private var lang by mutableStateOf("auto")
    private var heard by mutableStateOf("")
    private var level by mutableFloatStateOf(0f)
    private var composing = false
    private val undo = ArrayDeque<String>()
    /** Источник звука для проверок */
    companion object { @Volatile var source: (() -> Source)? = null }

    override fun onCreate() { super.onCreate(); saved.performRestore(null); life.currentState = Lifecycle.State.CREATED }
    override fun onCreateInputView(): View {
        window?.window?.decorView?.let { it.setViewTreeLifecycleOwner(this); it.setViewTreeSavedStateRegistryOwner(this) }
        return ComposeView(this).apply { setViewTreeLifecycleOwner(this@DictIme); setViewTreeSavedStateRegistryOwner(this@DictIme); setContent { Theme { Panel() } } }
    }
    override fun onEvaluateFullscreenMode() = false
    override fun onStartInputView(i: EditorInfo?, again: Boolean) {
        super.onStartInputView(i, again); life.currentState = Lifecycle.State.RESUMED; lang = App.lang
        undo.clear()
        val v = (i?.inputType ?: 0) and InputType.TYPE_MASK_VARIATION; val text = (i?.inputType ?: 0) and InputType.TYPE_MASK_CLASS == InputType.TYPE_CLASS_TEXT
        val secret = text && (v == InputType.TYPE_TEXT_VARIATION_PASSWORD || v == InputType.TYPE_TEXT_VARIATION_WEB_PASSWORD || v == InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD)
        if (secret) hint = "Пароль лучше набрать руками" else if (!on) begin()
    }
    override fun onFinishInputView(f: Boolean) { halt(); if (life.currentState != Lifecycle.State.DESTROYED) life.currentState = Lifecycle.State.STARTED; super.onFinishInputView(f) }
    // Система закрывает панель уже внутри super.onDestroy(), поэтому конец отмечаем после него
    override fun onDestroy() { halt(); super.onDestroy(); life.currentState = Lifecycle.State.DESTROYED }

    private fun begin() {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) { hint = "Разреши микрофон: коснись круга"; return }
        val me = ++turn; on = true; hint = "Говори"; heard = ""; composing = false
        val x = Dictation(lang, null, { c, p, l -> ui.post { if (me == turn) put(c, p, l) } }, { e -> ui.post { if (me == turn) { d = null; on = false; level = 0f; hint = e ?: "Коснись и говори" } } })
        d = x; x.start(source?.invoke() ?: MicSource()); tick(me)
    }
    private fun tick(me: Int) { if (me != turn || d == null) return; level = d?.level?.value ?: 0f; ui.postDelayed({ tick(me) }, 60) }
    /** Пауза: договорённое дописывается */
    private fun pause() { d?.stop(); on = false; hint = "Дописываю" }
    /** Поле закрыли: черновик остаётся в поле как есть */
    private fun halt() { turn++; d?.cancel(); d = null; on = false; level = 0f; if (composing) currentInputConnection?.finishComposingText(); composing = false; hint = "Коснись и говори" }

    private fun lead(): String { val b = currentInputConnection?.getTextBeforeCursor(1, 0); return if (b.isNullOrEmpty() || b.last().isWhitespace() || b.last() in "(«\"") "" else " " }

    private fun put(commit: String, partial: String, l: String) {
        val ic = currentInputConnection ?: return
        heard = l
        ic.beginBatchEdit()
        if (composing) { ic.setComposingText("", 1) }
        if (commit.isNotEmpty()) { ic.commitText(lead() + commit, 1); undo.clear() }
        if (partial.isNotEmpty()) { ic.setComposingText(lead() + partial, 1); composing = true } else if (composing) { ic.finishComposingText(); composing = false }
        ic.endBatchEdit()
    }

    /** Стирает слово слева; жест вправо возвращает */
    private fun word() {
        val ic = currentInputConnection ?: return
        if (composing) { ic.finishComposingText(); composing = false }
        if (!ic.getSelectedText(0).isNullOrEmpty()) { ic.commitText("", 1); return }
        val b = ic.getTextBeforeCursor(64, 0)?.toString() ?: return; if (b.isEmpty()) return
        val e = b.trimEnd(); val k = e.indexOfLast { it.isWhitespace() } + 1; val cut = b.substring(if (e.isEmpty()) 0 else k)
        undo.addLast(cut); ic.deleteSurroundingText(cut.length, 0)
    }
    private fun restore() { val w = undo.removeLastOrNull() ?: return; currentInputConnection?.commitText(w, 1) }
    private fun enter() {
        val e = currentInputEditorInfo; val a = (e?.imeOptions ?: 0) and EditorInfo.IME_MASK_ACTION
        if ((e?.imeOptions ?: 0) and EditorInfo.IME_FLAG_NO_ENTER_ACTION == 0 && a != EditorInfo.IME_ACTION_NONE && a != EditorInfo.IME_ACTION_UNSPECIFIED) currentInputConnection?.performEditorAction(a)
        else sendDownUpKeyEvents(KeyEvent.KEYCODE_ENTER)
    }
    private fun leave() { halt(); if (!switchToPreviousInputMethod() && !switchToNextInputMethod(false)) getSystemService(InputMethodManager::class.java).showInputMethodPicker() }

    @Composable private fun Panel() {
        val hap = LocalHapticFeedback.current
        Column(Modifier.fillMaxWidth().background(C.bg).navigationBarsPadding().padding(16.dp, 14.dp, 16.dp, 18.dp).pointerInput(Unit) {
            var sum = 0f; val step = 34.dp.toPx()
            detectHorizontalDragGestures(onDragStart = { sum = 0f }) { _, dx ->
                sum += dx
                while (sum < -step) { sum += step; word(); hap.performHapticFeedback(HapticFeedbackType.TextHandleMove) }
                while (sum > step) { sum -= step; if (undo.isNotEmpty()) { restore(); hap.performHapticFeedback(HapticFeedbackType.TextHandleMove) } }
            }
        }, horizontalAlignment = Alignment.CenterHorizontally) {
            Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                Langs(lang) { lang = it; App.lang = it; if (on) { halt(); begin() } }
                Round(R.drawable.i_keyboard, "Обычная клавиатура", 44.dp) { leave() }
            }
            Row(Modifier.fillMaxWidth().padding(top = 6.dp), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                Round(R.drawable.i_bksp, "Стереть слово", 56.dp) { word() }
                Orb(on, level, 92.dp, if (on) "Остановить диктовку" else "Начать диктовку") {
                    if (on) pause() else if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED)
                        startActivity(Intent(this@DictIme, MainActivity::class.java).putExtra("mic", true).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) else if (d == null) begin()
                }
                Round(R.drawable.i_enter, "Ввод", 56.dp) { enter() }
            }
            AnimatedContent(if (on && heard.isNotEmpty() && lang == "auto") mapOf("ru" to "Слышу русский", "kk" to "Қазақша тыңдап тұрмын", "en" to "Listening in English")[heard] ?: hint else hint,
                transitionSpec = { fadeIn() togetherWith fadeOut() }, label = "hint") { T(it, 13.sp, c = C.dim, lines = 1) }
        }
    }
}
