package com.yourname.orthoguide

import android.content.Context
import android.graphics.Color
import android.os.Bundle
import android.util.Log
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ImageView
import android.widget.TextView
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.yourname.orthoguide.network.NotificationItem
import com.yourname.orthoguide.network.RetrofitClient
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class NotificationsActivity : AppCompatActivity() {
    private lateinit var rvNotifications: RecyclerView
    private lateinit var adapter: NotificationsAdapter
    private val notifications = mutableListOf<NotificationItem>()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_notifications)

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

        rvNotifications = findViewById(R.id.rv_notifications)
        rvNotifications.layoutManager = LinearLayoutManager(this)
        adapter = NotificationsAdapter(notifications) { notification ->
            markAsRead(notification.id)
        }
        rvNotifications.adapter = adapter

        // Mark notifications as seen locally for the badge
        val prefs = getSharedPreferences("OrthoGuidePrefs", MODE_PRIVATE)
        prefs.edit().putBoolean("notif_seen", true).apply()

        fetchNotifications()
    }

    private fun fetchNotifications() {
        val sharedPref = getSharedPreferences("OrthoPref", Context.MODE_PRIVATE)
        val userId = sharedPref.getString("USER_ID", "") ?: ""
        if (userId.isEmpty()) return

        RetrofitClient.service.getPatientNotifications(userId).enqueue(object : Callback<List<NotificationItem>> {
            override fun onResponse(call: Call<List<NotificationItem>>, response: Response<List<NotificationItem>>) {
                if (response.isSuccessful) {
                    val list = response.body()
                    if (list != null) {
                        notifications.clear()
                        notifications.addAll(list)
                        adapter.notifyDataSetChanged()
                    }
                }
            }

            override fun onFailure(call: Call<List<NotificationItem>>, t: Throwable) {
                Log.e("OrthoGuide", "Failed to fetch notifications", t)
            }
        })
    }

    private fun markAsRead(id: Int) {
        RetrofitClient.service.markNotificationRead(id).enqueue(object : Callback<com.yourname.orthoguide.network.GenericResponse> {
            override fun onResponse(call: Call<com.yourname.orthoguide.network.GenericResponse>, response: Response<com.yourname.orthoguide.network.GenericResponse>) {
                if (response.isSuccessful) {
                    // Refresh or update locally
                    fetchNotifications()
                }
            }
            override fun onFailure(call: Call<com.yourname.orthoguide.network.GenericResponse>, t: Throwable) {
                Log.e("OrthoGuide", "Failed to mark as read", t)
            }
        })
    }

    class NotificationsAdapter(
        private val items: List<NotificationItem>,
        private val onItemClick: (NotificationItem) -> Unit
    ) : RecyclerView.Adapter<NotificationsAdapter.ViewHolder>() {

        class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
            val title: TextView = view.findViewById(R.id.tv_notif_title)
            val message: TextView = view.findViewById(R.id.tv_notif_message)
            val time: TextView = view.findViewById(R.id.tv_notif_time)
            val icon: ImageView = view.findViewById(R.id.iv_notif_icon)
            val iconBg: View = view.findViewById(R.id.fl_notif_icon_bg)
            val unreadDot: View = view.findViewById(R.id.v_unread_dot)
            val itemLayout: View = view.findViewById(R.id.ll_notif_item)
        }

        override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
            val view = LayoutInflater.from(parent.context).inflate(R.layout.item_notification, parent, false)
            return ViewHolder(view)
        }

        override fun onBindViewHolder(holder: ViewHolder, position: Int) {
            val item = items[position]
            holder.title.text = getTitle(item.type)
            holder.message.text = item.message
            holder.time.text = item.createdAt ?: "Today"
            
            // Set icon and background based on type
            when (item.type) {
                "appointment" -> {
                    holder.icon.setImageResource(R.drawable.ic_notif_calendar)
                    holder.iconBg.setBackgroundResource(R.drawable.bg_notif_blue)
                }
                "concern" -> {
                    holder.icon.setImageResource(R.drawable.ic_notif_check)
                    holder.iconBg.setBackgroundResource(R.drawable.bg_notif_green)
                }
                else -> {
                    holder.icon.setImageResource(R.drawable.ic_notif_sparkle)
                    holder.iconBg.setBackgroundResource(R.drawable.bg_notif_purple)
                }
            }

            holder.unreadDot.visibility = if (item.isRead) View.GONE else View.VISIBLE
            holder.itemLayout.setBackgroundColor(if (item.isRead) Color.WHITE else Color.parseColor("#FAFAFA"))

            holder.itemView.setOnClickListener {
                onItemClick(item)
            }
        }

        override fun getItemCount() = items.size

        private fun getTitle(type: String): String {
            return when (type) {
                "appointment" -> "Appointment Updated"
                "concern" -> "Concern Status"
                "reminder" -> "Hygiene Reminder"
                else -> "New Notification"
            }
        }
    }
}
