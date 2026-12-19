package com.chibipet

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.graphics.BitmapFactory
import android.graphics.PixelFormat
import android.graphics.drawable.Icon
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.view.Gravity
import android.view.MotionEvent
import android.view.WindowManager
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import kotlin.math.abs
import kotlin.random.Random

/**
 * Floating chibi pet over other apps (SYSTEM_ALERT_WINDOW).
 * Drag to move, tap to poke (expression changes), long-press to feed,
 * idle wander + speech bubbles, stretch/water reminder every 45 min.
 */
class PetOverlayService : Service() {
    private lateinit var wm: WindowManager
    private lateinit var root: LinearLayout
    private lateinit var pet: ImageView
    private lateinit var bubble: TextView
    private lateinit var params: WindowManager.LayoutParams
    private val handler = Handler(Looper.getMainLooper())
    private var pokes = 0
    private var expr = "idle"

    private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()

    private fun sprite(name: String) =
        assets.open("sprites/$name.png").use { BitmapFactory.decodeStream(it) }

    private fun setExpr(name: String, say: String? = null, holdMs: Long = 2600) {
        expr = name; pet.setImageBitmap(sprite(name))
        if (say != null) { bubble.text = say; bubble.visibility = TextView.VISIBLE
            handler.postDelayed({ bubble.visibility = TextView.GONE }, 3400) }
        if (holdMs > 0) handler.postDelayed({ if (expr == name) setExpr("idle", null, 0) }, holdMs)
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            stopSelf()
            return START_NOT_STICKY
        }
        return START_STICKY
    }

    override fun onCreate() {
        super.onCreate()
        startForeground(1, notification())
        wm = getSystemService(WINDOW_SERVICE) as WindowManager
        bubble = TextView(this).apply {
            setBackgroundColor(0xE6FFFFFF.toInt())
            setPadding(dp(12), dp(6), dp(12), dp(6))
            textSize = 14f; visibility = TextView.GONE
        }
        pet = ImageView(this).apply { setImageBitmap(sprite("idle")) }
        root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER_HORIZONTAL
            addView(bubble); addView(pet, LinearLayout.LayoutParams(dp(150), dp(204)))
        }
        params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE, PixelFormat.TRANSLUCENT
        ).apply { gravity = Gravity.TOP or Gravity.START; x = 60; y = 500 }
        wm.addView(root, params)
        setExpr("idle", "我来陪你啦！拖我、戳我都可以～")

        var downX = 0f; var downY = 0f; var startX = 0; var startY = 0; var downAt = 0L
        root.setOnTouchListener { _, e ->
            when (e.action) {
                MotionEvent.ACTION_DOWN -> { downX = e.rawX; downY = e.rawY
                    startX = params.x; startY = params.y; downAt = System.currentTimeMillis(); true }
                MotionEvent.ACTION_MOVE -> {
                    params.x = startX + (e.rawX - downX).toInt()
                    params.y = startY + (e.rawY - downY).toInt()
                    wm.updateViewLayout(root, params); true }
                MotionEvent.ACTION_UP -> {
                    val moved = abs(e.rawX - downX) + abs(e.rawY - downY)
                    if (moved < 24) {
                        if (System.currentTimeMillis() - downAt > 550) {
                            setExpr("eating", "啊呜，好吃！谢谢投喂", 4200)
                        } else if (++pokes >= 4) {
                            pokes = 0; setExpr("angry", "别戳啦，我躲远一点！")
                            params.x += if (params.x < 400) 260 else -260
                            wm.updateViewLayout(root, params)
                        } else setExpr("shy", listOf("呀！", "嘿嘿，好痒", "被你发现啦")[pokes % 3])
                    }
                    true }
                else -> false
            }
        }
        scheduleIdle(); scheduleReminder()
    }

    private fun scheduleIdle() {
        handler.postDelayed({
            if (Random.nextInt(3) == 0) {
                params.x = (params.x + Random.nextInt(-90, 91)).coerceAtLeast(0)
                wm.updateViewLayout(root, params)
            }
            if (Random.nextInt(4) == 0)
                setExpr(listOf("idle", "shy", "tired", "sleeping").random(),
                    listOf("我陪着你呢", "记得喝水哦", "加油加油", "歇一会儿吧").random())
            scheduleIdle()
        }, 9000)
    }

    private fun scheduleReminder() {
        handler.postDelayed({
            setExpr("tired", "45 分钟啦，起来活动一下、喝口水吧～", 4000)
            scheduleReminder()
        }, 45 * 60 * 1000L)
    }

    private fun notification(): Notification {
        val ch = NotificationChannel("pet", "Chibi Pet", NotificationManager.IMPORTANCE_LOW)
        getSystemService(NotificationManager::class.java).createNotificationChannel(ch)
        val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        val openApp = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), flags)
        val stopPet = PendingIntent.getService(this, 1,
            Intent(this, PetOverlayService::class.java).setAction(ACTION_STOP), flags)
        return Notification.Builder(this, "pet")
            .setContentTitle("🐾 Chibi Pet 陪伴中")
            .setContentText("她在屏幕上陪你，点这里回到设置")
            .setSmallIcon(R.drawable.ic_stat_paw)
            .setContentIntent(openApp)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .addAction(Notification.Action.Builder(
                Icon.createWithResource(this, R.drawable.ic_stat_paw), "让她休息", stopPet).build())
            .build()
    }

    override fun onDestroy() {
        handler.removeCallbacksAndMessages(null)
        if (::root.isInitialized) wm.removeView(root)
        super.onDestroy()
    }

    companion object {
        const val ACTION_STOP = "com.chibipet.action.STOP"
    }
}
