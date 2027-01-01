package fr.elyra.grandpas

import android.annotation.SuppressLint
import android.net.Uri
import android.os.Bundle
import android.util.Base64
import android.view.HapticFeedbackConstants
import android.webkit.*
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.addCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.time.TimeRangeFilter
import androidx.lifecycle.lifecycleScope
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject

private const val origin = "https://appassets.androidplatform.net"
private const val game = "$origin/assets/elyra.html"

class GameActivity : ComponentActivity() {
    private lateinit var web: WebView
    private val stepsAccess = HealthPermission.getReadPermission(StepsRecord::class)
    private data class Request(val id: Int, val since: LocalDate)
    private var waiting: Request? = null
    private val permissions = registerForActivityResult(
        PermissionController.createRequestPermissionResultContract()
    ) { granted ->
        waiting?.let {
            if (stepsAccess in granted) read(it, false) else reply(it.id, error = "permission")
        }
        waiting = null
    }

    private var upload: ValueCallback<Array<Uri>>? = null
    private val filePicker = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        upload?.onReceiveValue(uri?.let { arrayOf(it) })
        upload = null
    }
    private var download: ByteArray? = null
    private val saveJSON = registerForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { write(it) }
    private val saveImage = registerForActivityResult(ActivityResultContracts.CreateDocument("image/png")) { write(it) }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val assets = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
        web = WebView(this)
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        }
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) =
                request.url.toString() != game
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest) =
                assets.shouldInterceptRequest(request.url)
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                webView: WebView, filePathCallback: ValueCallback<Array<Uri>>,
                fileChooserParams: FileChooserParams
            ): Boolean {
                upload?.onReceiveValue(null)
                upload = filePathCallback
                filePicker.launch(arrayOf("application/json", "text/plain"))
                return true
            }
        }

        // The interface is injected only into this packaged origin. No remote code
        // or iframe can request permissions or call the document picker.
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            for (name in listOf("ElyraHealth", "ElyraExport", "ElyraHaptics", "ElyraWidget")) {
                WebViewCompat.addWebMessageListener(web, name, setOf(origin)) { _, message, _, main, _ ->
                    if (main && web.url == game) {
                        val body = runCatching { JSONObject(message.data ?: "") }.getOrNull()
                        if (body != null) {
                            when (name) {
                                "ElyraHealth" -> receive(body)
                                "ElyraExport" -> exportFile(body)
                                "ElyraWidget" -> TrailWidget.receive(this@GameActivity, body)
                                "ElyraHaptics" -> if (web.hasWindowFocus()) {
                                    val feedback = when (body.optString("kind")) {
                                        "discovery" -> HapticFeedbackConstants.CLOCK_TICK
                                        "success" -> HapticFeedbackConstants.VIRTUAL_KEY
                                        "gate" -> HapticFeedbackConstants.LONG_PRESS
                                        else -> null
                                    }
                                    if (feedback != null) web.performHapticFeedback(feedback)
                                }
                            }
                        }
                    }
                }
            }
        }
        ViewCompat.setOnApplyWindowInsetsListener(web) { view, window ->
            val area = window.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            view.setPadding(area.left, area.top, area.right, area.bottom)
            window
        }
        setContentView(web)
        onBackPressedDispatcher.addCallback(this) {
            web.evaluateJavascript(
                """(() => {
                    const d = document.querySelector("dialog[open]");
                    if (d) { d.dispatchEvent(new Event("cancel")); return true }
                    if (document.querySelector(".immersive")) {
                      window.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"})); return true
                    }
                    return false
                })()""".trimIndent()
            ) { if (it != "true") moveTaskToBack(true) }
        }
        web.loadUrl(game)
    }

    private fun receive(body: JSONObject) {
        val id = body.optInt("id", -1)
        val start = runCatching { LocalDate.parse(body.getString("since")) }.getOrNull()
        val today = LocalDate.now()
        if (id < 1 || start == null || start < today.minusDays(6) || start > today) {
            reply(id, error = "date")
            return
        }
        read(Request(id, start), body.optBoolean("authorize", false))
    }

    private fun read(request: Request, ask: Boolean) {
        lifecycleScope.launch {
            try {
                if (HealthConnectClient.getSdkStatus(this@GameActivity) != HealthConnectClient.SDK_AVAILABLE) {
                    reply(request.id, error = "unavailable")
                    return@launch
                }
                val client = HealthConnectClient.getOrCreate(this@GameActivity)
                if (stepsAccess !in client.permissionController.getGrantedPermissions()) {
                    if (ask && waiting == null) {
                        waiting = request
                        permissions.launch(setOf(stepsAccess))
                    } else reply(request.id, error = "permission")
                    return@launch
                }
                val totals = JSONObject()
                val zone = ZoneId.systemDefault()
                val now = Instant.now()
                val today = now.atZone(zone).toLocalDate()
                var day = maxOf(request.since, today.minusDays(6))
                while (day <= today) {
                    // Local midnight can be 23 or 25 hours from the next one.
                    val start = day.atStartOfDay(zone).toInstant()
                    val end = minOf(day.plusDays(1).atStartOfDay(zone).toInstant(), now)
                    if (start < end) {
                        val total = client.aggregate(AggregateRequest(
                            metrics = setOf(StepsRecord.COUNT_TOTAL),
                            timeRangeFilter = TimeRangeFilter.between(start, end)
                        ))
                        totals.put(day.toString(), total[StepsRecord.COUNT_TOTAL] ?: 0L)
                    }
                    day = day.plusDays(1)
                }
                reply(request.id, totals)
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (_: SecurityException) {
                reply(request.id, error = "permission")
            } catch (_: Exception) {
                reply(request.id, error = "read")
            }
        }
    }

    private fun reply(id: Int, days: JSONObject = JSONObject(), error: String? = null) {
        val detail = JSONObject().put("id", id).put("days", days).put("error", error)
        web.evaluateJavascript("window.dispatchEvent(new CustomEvent('elyra-step-result',{detail:$detail}))", null)
    }

    private fun exportFile(data: JSONObject) {
        val kind = data.optString("kind")
        val encoded = data.optString("base64")
        if (kind !in setOf("png", "json") || encoded.length > 11_000_000 || download != null) return
        download = runCatching { Base64.decode(encoded, Base64.NO_WRAP) }.getOrNull() ?: return
        val name = "elyra-" + LocalDate.now() + "." + kind
        if (kind == "json") saveJSON.launch(name) else saveImage.launch(name)
    }

    private fun write(uri: Uri?) {
        val data = download ?: return
        download = null
        if (uri == null) return
        lifecycleScope.launch {
            val ok = withContext(Dispatchers.IO) {
                runCatching { requireNotNull(contentResolver.openOutputStream(uri)).use { it.write(data) } }.isSuccess
            }
            if (!ok) Toast.makeText(this@GameActivity, "Export impossible.", Toast.LENGTH_SHORT).show()
        }
    }

    override fun onResume() {
        super.onResume()
        web.onResume()
        web.evaluateJavascript("window.dispatchEvent(new Event('elyra-resume'))", null)
    }

    override fun onPause() {
        web.onPause()
        super.onPause()
    }

    override fun onDestroy() {
        upload?.onReceiveValue(null)
        web.destroy()
        super.onDestroy()
    }
}
