package com.yourname.orthoguide

import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.util.Log
import android.view.View
import android.widget.LinearLayout
import android.widget.TextView
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.yourname.orthoguide.network.AnalyticsOverviewResponse
import com.yourname.orthoguide.network.RetrofitClient
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response
import java.text.SimpleDateFormat
import java.util.*

class AdminDashboardActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_admin_dashboard)

        @Suppress("DEPRECATION")
        window.statusBarColor = Color.TRANSPARENT
        WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightStatusBars = false

        val rootView = findViewById<View>(R.id.admin_dashboard_root)
        if (rootView != null) {
            ViewCompat.setOnApplyWindowInsetsListener(rootView) { v, insets ->
                val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
                v.setPadding(systemBars.left, 0, systemBars.right, 0)

                val topBar = findViewById<View>(R.id.ll_admin_top_bar)
                topBar?.setPadding(
                    topBar.paddingLeft,
                    systemBars.top + dpToPx(12),
                    topBar.paddingRight,
                    topBar.paddingBottom
                )
                insets
            }
        }

        // Navigation
        findViewById<View>(R.id.card_clinicians)?.setOnClickListener {
            startActivity(Intent(this, ManageCliniciansActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            })
            @Suppress("DEPRECATION")
            overridePendingTransition(0, 0)
        }

        findViewById<View>(R.id.admin_nav_clinicians)?.setOnClickListener {
            startActivity(Intent(this, ManageCliniciansActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            })
            @Suppress("DEPRECATION")
            overridePendingTransition(0, 0)
        }

        findViewById<View>(R.id.admin_nav_patients)?.setOnClickListener {
            startActivity(Intent(this, ManagePatientsActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            })
            @Suppress("DEPRECATION")
            overridePendingTransition(0, 0)
        }

        findViewById<View>(R.id.admin_nav_settings)?.setOnClickListener {
            startActivity(Intent(this, AdminSettingsActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            })
            @Suppress("DEPRECATION")
            overridePendingTransition(0, 0)
        }

        fetchAnalytics()
    }

    override fun onResume() {
        super.onResume()
        updateHeader()
        fetchAnalytics()
    }

    private fun fetchAnalytics() {
        RetrofitClient.service.getAnalyticsOverview().enqueue(object : Callback<AnalyticsOverviewResponse> {
            override fun onResponse(call: Call<AnalyticsOverviewResponse>, response: Response<AnalyticsOverviewResponse>) {
                if (response.isSuccessful) {
                    val data = response.body() ?: return

                    // Update stat cards
                    findViewById<TextView>(R.id.tv_total_patients_count)?.text = (data.totalPatients ?: 0).toString()
                    findViewById<TextView>(R.id.tv_total_clinicians_count)?.text = (data.totalClinicians ?: 0).toString()
                    findViewById<TextView>(R.id.tv_priority_count)?.text = (data.pendingIssues ?: 0).toString()

                    // Update active count
                    val totalUsers = (data.totalPatients ?: 0) + (data.totalClinicians ?: 0) + (data.totalAdmins ?: 0)
                    findViewById<TextView>(R.id.tv_active_count)?.text = totalUsers.toString()
                } else {
                    Log.e("OrthoGuide", "Analytics fetch failed: ${response.code()}")
                }
            }

            override fun onFailure(call: Call<AnalyticsOverviewResponse>, t: Throwable) {
                Log.e("OrthoGuide", "Analytics API failed", t)
            }
        })
    }

    private fun updateHeader() {
        val tvDate = findViewById<TextView>(R.id.tv_today_date)
        val tvName = findViewById<TextView>(R.id.tv_admin_name_display)

        val sdf = SimpleDateFormat("EEEE, MMM d", Locale.getDefault())
        tvDate?.text = sdf.format(Date())

        val prefs = getSharedPreferences("OrthoPref", MODE_PRIVATE)
        val adminName = prefs.getString("USER_NAME", "System Admin")
        tvName?.text = adminName
    }

    private fun dpToPx(dp: Int): Int {
        return (dp * resources.displayMetrics.density).toInt()
    }
}
