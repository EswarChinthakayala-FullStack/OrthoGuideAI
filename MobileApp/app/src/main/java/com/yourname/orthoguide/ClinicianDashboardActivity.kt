package com.yourname.orthoguide

import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.util.Log
import android.view.LayoutInflater
import android.view.View
import android.widget.LinearLayout
import android.widget.TextView
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.yourname.orthoguide.network.ClinicianDashboardResponse
import com.yourname.orthoguide.network.RetrofitClient
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response
import java.util.*

class ClinicianDashboardActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Log.d("OrthoGuide", "ClinicianDashboardActivity created")
        enableEdgeToEdge()
        setContentView(R.layout.activity_clinician_dashboard)

        @Suppress("DEPRECATION")
        window.statusBarColor = Color.TRANSPARENT
        WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightStatusBars = true

        val rootView = findViewById<View>(R.id.clinician_dashboard_root)
        if (rootView != null) {
            ViewCompat.setOnApplyWindowInsetsListener(rootView) { v, insets ->
                val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
                v.setPadding(systemBars.left, 0, systemBars.right, 0)
                val topBar = findViewById<View>(R.id.ll_top_bar)
                topBar?.setPadding(
                    topBar.paddingLeft,
                    systemBars.top + dpToPx(12),
                    topBar.paddingRight,
                    topBar.paddingBottom
                )
                insets
            }
        }

        // Set greeting
        val hour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY)
        val greeting = when {
            hour < 12 -> "Good Morning,"
            hour < 17 -> "Good Afternoon,"
            else -> "Good Evening,"
        }
        findViewById<TextView>(R.id.tv_greeting)?.text = greeting

        // Set user name from prefs
        val prefs = getSharedPreferences("OrthoPref", MODE_PRIVATE)
        val userName = prefs.getString("USER_NAME", "Doctor")
        findViewById<TextView>(R.id.tv_doctor_name)?.text = "Dr. $userName"

        // Bottom Navigation
        findViewById<View>(R.id.patients_nav_item)?.setOnClickListener {
            startActivity(Intent(this, PatientsActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            })
            @Suppress("DEPRECATION")
            overridePendingTransition(0, 0)
        }

        findViewById<View>(R.id.nav_schedule)?.setOnClickListener {
            startActivity(Intent(this, ScheduleActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            })
            @Suppress("DEPRECATION")
            overridePendingTransition(0, 0)
        }

        findViewById<View>(R.id.nav_profile)?.setOnClickListener {
            startActivity(Intent(this, ClinicianProfileActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            })
            @Suppress("DEPRECATION")
            overridePendingTransition(0, 0)
        }

        // View All Patients
        findViewById<View>(R.id.tv_view_all_patients)?.setOnClickListener {
            startActivity(Intent(this, PatientsActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            })
            @Suppress("DEPRECATION")
            overridePendingTransition(0, 0)
        }

        fetchDashboardData()
    }

    override fun onResume() {
        super.onResume()
        fetchDashboardData()
    }

    private fun fetchDashboardData() {
        val prefs = getSharedPreferences("OrthoPref", MODE_PRIVATE)
        val userId = prefs.getString("USER_ID", "") ?: ""
        if (userId.isEmpty()) return

        RetrofitClient.service.getClinicianDashboard(userId).enqueue(object : Callback<ClinicianDashboardResponse> {
            override fun onResponse(call: Call<ClinicianDashboardResponse>, response: Response<ClinicianDashboardResponse>) {
                if (response.isSuccessful) {
                    val data = response.body() ?: return

                    // Update stat cards
                    findViewById<TextView>(R.id.tv_total_patients)?.text = (data.totalPatients ?: 0).toString()
                    findViewById<TextView>(R.id.tv_appointments_today)?.text = (data.appointmentsToday ?: 0).toString()
                    findViewById<TextView>(R.id.tv_priority_count)?.text = (data.needAttention ?: 0).toString()

                    // Update recent patients list
                    val patientsContainer = findViewById<LinearLayout>(R.id.ll_patients_list)
                    if (patientsContainer != null && data.recentPatients != null) {
                        patientsContainer.removeAllViews()
                        
                        if (data.recentPatients.isEmpty()) {
                            val emptyView = TextView(this@ClinicianDashboardActivity)
                            emptyView.text = "No patients assigned yet."
                            emptyView.setTextColor(Color.parseColor("#9CA3AF"))
                            emptyView.textSize = 14f
                            emptyView.setPadding(dpToPx(16), dpToPx(24), dpToPx(16), dpToPx(24))
                            patientsContainer.addView(emptyView)
                        } else {
                            data.recentPatients.take(5).forEach { patient ->
                                val patientView = LayoutInflater.from(this@ClinicianDashboardActivity)
                                    .inflate(R.layout.item_patient_card, patientsContainer, false)
                                
                                patientView.findViewById<TextView>(R.id.tv_patient_name)?.text = patient.name
                                patientView.findViewById<TextView>(R.id.tv_patient_id)?.text = "${patient.patientId} · ${patient.treatmentStage ?: "N/A"}"
                                
                                val statusView = patientView.findViewById<TextView>(R.id.tv_patient_status)
                                if (statusView != null) {
                                    statusView.text = patient.status?.uppercase() ?: "ACTIVE"
                                    when (patient.status?.lowercase()) {
                                        "critical", "attention" -> {
                                            statusView.setTextColor(Color.parseColor("#DC2626"))
                                            statusView.setBackgroundColor(Color.parseColor("#FEF2F2"))
                                        }
                                        else -> {
                                            statusView.setTextColor(Color.parseColor("#10B981"))
                                            statusView.setBackgroundColor(Color.parseColor("#F0FDF4"))
                                        }
                                    }
                                }
                                
                                val initialView = patientView.findViewById<TextView>(R.id.tv_patient_initial)
                                initialView?.text = patient.name.firstOrNull()?.toString() ?: "?"
                                
                                patientView.setOnClickListener {
                                    val intent = Intent(this@ClinicianDashboardActivity, PatientProfileActivity::class.java)
                                    intent.putExtra("patientName", patient.name)
                                    intent.putExtra("patientId", patient.patientId)
                                    startActivity(intent)
                                }
                                
                                patientsContainer.addView(patientView)
                            }
                        }
                    }

                    // Update today's schedule
                    val scheduleContainer = findViewById<LinearLayout>(R.id.ll_schedule_list)
                    if (scheduleContainer != null && data.todaySchedule != null) {
                        scheduleContainer.removeAllViews()
                        
                        if (data.todaySchedule.isEmpty()) {
                            val emptyView = TextView(this@ClinicianDashboardActivity)
                            emptyView.text = "No scheduled visits today."
                            emptyView.setTextColor(Color.parseColor("#9CA3AF"))
                            emptyView.textSize = 14f
                            emptyView.setPadding(dpToPx(16), dpToPx(24), dpToPx(16), dpToPx(24))
                            scheduleContainer.addView(emptyView)
                        } else {
                            data.todaySchedule.forEach { item ->
                                val scheduleView = LayoutInflater.from(this@ClinicianDashboardActivity)
                                    .inflate(R.layout.item_schedule_entry, scheduleContainer, false)
                                
                                scheduleView.findViewById<TextView>(R.id.tv_schedule_time)?.text = item.time ?: item.appointmentTime ?: "TBD"
                                scheduleView.findViewById<TextView>(R.id.tv_schedule_patient)?.text = item.patientName ?: "Patient"
                                scheduleView.findViewById<TextView>(R.id.tv_schedule_type)?.text = item.type ?: item.appointmentType ?: "Checkup"
                                
                                scheduleContainer.addView(scheduleView)
                            }
                        }
                    }
                } else {
                    Log.e("OrthoGuide", "Clinician dashboard fetch failed: ${response.code()}")
                }
            }

            override fun onFailure(call: Call<ClinicianDashboardResponse>, t: Throwable) {
                Log.e("OrthoGuide", "Clinician Dashboard API failed", t)
            }
        })
    }

    private fun dpToPx(dp: Int): Int {
        val density = resources.displayMetrics.density
        return (dp * density).toInt()
    }
}
