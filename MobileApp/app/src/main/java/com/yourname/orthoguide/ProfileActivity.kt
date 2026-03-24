package com.yourname.orthoguide

import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.util.Log
import android.view.View
import android.widget.TextView
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.yourname.orthoguide.network.ProfileResponse
import com.yourname.orthoguide.network.RetrofitClient
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class ProfileActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_profile)

        WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightStatusBars = true

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.card_toolbar)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(0, systemBars.top, 0, 0)
            insets
        }

        findViewById<View>(R.id.iv_back).setOnClickListener {
            finish()
        }

        val sharedPref = getSharedPreferences("OrthoPref", Context.MODE_PRIVATE)
        val userRole = sharedPref.getString("USER_ROLE", "patient") ?: "patient"
        val userId = sharedPref.getString("USER_ID", "") ?: ""

        // Quick update with locally stored name
        findViewById<TextView>(R.id.tv_profile_name).text = sharedPref.getString("USER_NAME", "User")
        findViewById<TextView>(R.id.tv_profile_role_id).text = "${userRole.replaceFirstChar { it.uppercase() }} • ID: $userId"

        // Navigation
        findViewById<View>(R.id.ll_edit_profile).setOnClickListener {
            val intent = Intent(this, EditProfileActivity::class.java)
            startActivity(intent)
        }

        findViewById<View>(R.id.ll_help_support).setOnClickListener {
            startActivity(Intent(this, HelpSupportActivity::class.java))
        }

        findViewById<View>(R.id.ll_logout).setOnClickListener {
            sharedPref.edit().clear().apply()
            val intent = Intent(this, UnifiedLoginActivity::class.java)
            intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
            startActivity(intent)
        }

        setupBottomNavigation()
        fetchProfileData(userRole, userId)
    }

    private fun fetchProfileData(role: String, id: String) {
        if (id.isEmpty()) return

        val call = if (role == "patient") {
            RetrofitClient.service.getPatientProfile(id)
        } else {
            RetrofitClient.service.getClinicianProfile(id)
        }

        call.enqueue(object : Callback<ProfileResponse> {
            override fun onResponse(call: Call<ProfileResponse>, response: Response<ProfileResponse>) {
                if (response.isSuccessful) {
                    val profile = response.body() ?: return
                    
                    findViewById<TextView>(R.id.tv_profile_name).text = profile.name
                    findViewById<TextView>(R.id.tv_profile_email).text = profile.email ?: "No email set"
                    findViewById<TextView>(R.id.tv_profile_phone).text = profile.phone ?: "No phone set"
                    
                    // Update shared prefs with latest name
                    getSharedPreferences("OrthoPref", Context.MODE_PRIVATE).edit()
                        .putString("USER_NAME", profile.name)
                        .apply()
                }
            }

            override fun onFailure(call: Call<ProfileResponse>, t: Throwable) {
                Log.e("OrthoGuide", "Profile fetch failed", t)
            }
        })
    }

    private fun setupBottomNavigation() {
        findViewById<View>(R.id.tab_home).setOnClickListener {
            startActivity(Intent(this, DashboardActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            })
            @Suppress("DEPRECATION")
            overridePendingTransition(0, 0)
        }

        findViewById<View>(R.id.tab_chat).setOnClickListener {
            startActivity(Intent(this, ChatBotActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            })
            @Suppress("DEPRECATION")
            overridePendingTransition(0, 0)
        }

        findViewById<View>(R.id.tab_progress).setOnClickListener {
            startActivity(Intent(this, ProgressActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            })
            @Suppress("DEPRECATION")
            overridePendingTransition(0, 0)
        }
        
        findViewById<View>(R.id.tab_profile).setOnClickListener { /* Already here */ }
    }
}
