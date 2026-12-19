package com.chibipet

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast

/** One entry point: choose full in-app mode or the floating overlay mode. */
class MainActivity : Activity() {
    private lateinit var overlayButton: Button

    private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val background = Color.parseColor("#FFF3F8")
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(dp(24), dp(32), dp(24), dp(24))
            setBackgroundColor(background)
        }

        content.addView(TextView(this).apply {
            text = "🐾 Chibi Pet"
            textSize = 27f
            gravity = Gravity.CENTER
            setTextColor(Color.parseColor("#5B3A44"))
            setPadding(0, dp(8), 0, dp(8))
        })

        content.addView(TextView(this).apply {
            text = "先选一个模式开始测试：\n\n完整模式：聊天、小游戏、性格、换装、签到、导入角色，全屏陪伴。\n\n悬浮模式：宠物飘在其他应用上，可拖拽、戳、喂食和提醒。"
            textSize = 15f
            setTextColor(Color.parseColor("#7A5563"))
            setLineSpacing(0f, 1.15f)
            setPadding(0, dp(4), 0, dp(20))
        })

        content.addView(Button(this).apply {
            text = "进入完整模式"
            textSize = 16f
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
            setOnClickListener {
                startActivity(Intent(this@MainActivity, WebActivity::class.java))
            }
        })

        overlayButton = Button(this).apply {
            textSize = 16f
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = dp(12) }
            setOnClickListener { startOverlayMode() }
        }
        content.addView(overlayButton)

        content.addView(Button(this).apply {
            text = "关闭悬浮宠物"
            textSize = 15f
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = dp(12) }
            setOnClickListener {
                stopService(Intent(this@MainActivity, PetOverlayService::class.java))
                Toast.makeText(this@MainActivity, "悬浮宠物已关闭", Toast.LENGTH_SHORT).show()
            }
        })

        content.addView(TextView(this).apply {
            text = "说明：完整模式不会飘在其他应用上方；悬浮模式目前是表情宠物，聊天和小游戏在完整模式里。"
            textSize = 12.5f
            setTextColor(Color.parseColor("#A07C8B"))
            setLineSpacing(0f, 1.15f)
            setPadding(0, dp(20), 0, dp(8))
        })

        setContentView(ScrollView(this).apply {
            setBackgroundColor(background)
            addView(content)
        })
        requestNotificationPermission()
        refreshOverlayButton()
    }

    override fun onResume() {
        super.onResume()
        refreshOverlayButton()
    }

    private fun refreshOverlayButton() {
        if (!::overlayButton.isInitialized) return
        overlayButton.text = if (Settings.canDrawOverlays(this)) {
            "开启悬浮宠物"
        } else {
            "开启悬浮宠物（需要悬浮窗权限）"
        }
    }

    private fun startOverlayMode() {
        if (!Settings.canDrawOverlays(this)) {
            Toast.makeText(this, "先去授权「显示在其他应用上层」，回来再点一次", Toast.LENGTH_LONG).show()
            startActivity(Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:$packageName")
            ))
            return
        }
        startForegroundService(Intent(this, PetOverlayService::class.java))
        moveTaskToBack(true)
    }

    /** Android 13+ needs this runtime permission before the foreground notification is shown. */
    private fun requestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 100)
        }
    }
}
