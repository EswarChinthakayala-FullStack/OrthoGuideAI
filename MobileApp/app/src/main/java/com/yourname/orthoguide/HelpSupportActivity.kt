package com.yourname.orthoguide

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.util.Log
import android.view.View
import android.widget.TextView
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.yourname.orthoguide.network.RetrofitClient
import com.yourname.orthoguide.network.SupportInfoResponse
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class HelpSupportActivity : AppCompatActivity() {

    private var clinicPhone: String = "+1 (234) 567-8901"
    private var clinicEmail: String = "support@orthoguide.com"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_help_support)

        WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightStatusBars = true

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.card_toolbar)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(0, systemBars.top, 0, 0)
            insets
        }

        findViewById<View>(R.id.iv_back)?.setOnClickListener {
            finish()
        }

        findViewById<View>(R.id.fl_phone)?.setOnClickListener {
            val intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:$clinicPhone"))
            startActivity(intent)
        }

        findViewById<View>(R.id.fl_email)?.setOnClickListener {
            val intent = Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:$clinicEmail"))
            intent.putExtra(Intent.EXTRA_SUBJECT, "Support Request - OrthoGuide")
            startActivity(intent)
        }

        fetchSupportInfo()
    }

    private fun fetchSupportInfo() {
        RetrofitClient.service.getSupportInfo().enqueue(object : Callback<SupportInfoResponse> {
            override fun onResponse(call: Call<SupportInfoResponse>, response: Response<SupportInfoResponse>) {
                if (response.isSuccessful) {
                    val info = response.body() ?: return
                    clinicPhone = info.adminPhone ?: clinicPhone
                    clinicEmail = info.supportEmail ?: clinicEmail

                    findViewById<TextView>(R.id.tv_phone_value)?.text = clinicPhone
                    findViewById<TextView>(R.id.tv_email_value)?.text = clinicEmail
                }
            }

            override fun onFailure(call: Call<SupportInfoResponse>, t: Throwable) {
                Log.e("OrthoGuide", "Failed to fetch support info", t)
            }
        })
    }
}