package com.yourname.orthoguide

import android.content.Context
import android.graphics.Color
import android.os.Bundle
import android.util.Log
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.yourname.orthoguide.network.AppointmentItem
import com.yourname.orthoguide.network.RetrofitClient
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response
import java.text.SimpleDateFormat
import java.util.*

class AppointmentsActivity : AppCompatActivity() {
    private lateinit var rvUpcoming: RecyclerView
    private lateinit var rvPast: RecyclerView
    private val upcomingList = mutableListOf<AppointmentItem>()
    private val pastList = mutableListOf<AppointmentItem>()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_appointments)

        @Suppress("DEPRECATION")
        window.statusBarColor = Color.TRANSPARENT
        WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightStatusBars = true

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.card_toolbar)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(0, systemBars.top, 0, 0)
            insets
        }

        findViewById<View>(R.id.iv_back)?.setOnClickListener {
            finish()
        }

        rvUpcoming = findViewById(R.id.rv_upcoming_appointments)
        rvPast = findViewById(R.id.rv_past_appointments)

        rvUpcoming.layoutManager = LinearLayoutManager(this)
        rvPast.layoutManager = LinearLayoutManager(this)

        fetchAppointments()
    }

    private fun fetchAppointments() {
        val sharedPref = getSharedPreferences("OrthoPref", Context.MODE_PRIVATE)
        val userId = sharedPref.getString("USER_ID", "") ?: ""
        if (userId.isEmpty()) return

        RetrofitClient.service.getPatientAppointments(userId).enqueue(object : Callback<List<AppointmentItem>> {
            override fun onResponse(call: Call<List<AppointmentItem>>, response: Response<List<AppointmentItem>>) {
                if (response.isSuccessful) {
                    val all = response.body() ?: emptyList()
                    
                    upcomingList.clear()
                    pastList.clear()
                    
                    val now = Date()
                    val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
                    
                    for (item in all) {
                        try {
                            val date = sdf.parse(item.date)
                            if (date != null && date.after(now)) {
                                upcomingList.add(item)
                            } else {
                                pastList.add(item)
                            }
                        } catch (e: Exception) {
                            upcomingList.add(item) // Fallback to upcoming if parse fails
                        }
                    }
                    
                    rvUpcoming.adapter = AppointmentAdapter(upcomingList)
                    rvPast.adapter = AppointmentAdapter(pastList)
                }
            }

            override fun onFailure(call: Call<List<AppointmentItem>>, t: Throwable) {
                Log.e("OrthoGuide", "Failed to fetch appointments", t)
            }
        })
    }

    class AppointmentAdapter(private val items: List<AppointmentItem>) : 
        RecyclerView.Adapter<AppointmentAdapter.ViewHolder>() {

        class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
            val type: TextView = view.findViewById(R.id.tv_appt_type)
            val clinician: TextView = view.findViewById(R.id.tv_clinician_name)
            val date: TextView = view.findViewById(R.id.tv_appt_date)
            val time: TextView = view.findViewById(R.id.tv_appt_time)
            val status: TextView = view.findViewById(R.id.tv_status_badge)
            val border: View = view.findViewById(R.id.v_appt_border)
        }

        override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
            val view = LayoutInflater.from(parent.context).inflate(R.layout.item_appointment, parent, false)
            return ViewHolder(view)
        }

        override fun onBindViewHolder(holder: ViewHolder, position: Int) {
            val item = items[position]
            holder.type.text = item.type
            holder.clinician.text = item.clinicianName
            holder.date.text = item.date
            holder.time.text = item.time ?: "TBD"
            holder.status.text = item.status?.uppercase() ?: "SCHEDULED"
            
            // Highlight past vs upcoming
            if (item.status == "completed") {
                holder.border.setBackgroundColor(Color.parseColor("#9CA3AF"))
                holder.status.setTextColor(Color.parseColor("#4B5563"))
                holder.status.backgroundTintList = android.content.res.ColorStateList.valueOf(Color.parseColor("#F3F4F6"))
            } else {
                holder.border.setBackgroundColor(Color.parseColor("#00B884"))
                holder.status.setTextColor(Color.parseColor("#00B884"))
                holder.status.backgroundTintList = android.content.res.ColorStateList.valueOf(Color.parseColor("#E6F7F1"))
            }
        }

        override fun getItemCount() = items.size
    }
}
