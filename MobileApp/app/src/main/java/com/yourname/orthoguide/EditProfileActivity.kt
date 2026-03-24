package com.yourname.orthoguide

import android.content.Context
import android.graphics.Color
import android.os.Bundle
import android.util.Log
import android.view.View
import android.widget.EditText
import android.widget.TextView
import android.widget.Toast
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.yourname.orthoguide.network.GenericResponse
import com.yourname.orthoguide.network.RetrofitClient
import com.yourname.orthoguide.network.UpdateProfileRequest
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class EditProfileActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_edit_profile)

        @Suppress("DEPRECATION")
        window.statusBarColor = Color.TRANSPARENT
        WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightStatusBars = true

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.card_toolbar)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(0, systemBars.top, 0, 0)
            insets
        }

        val etName = findViewById<EditText>(R.id.et_name)
        val etEmail = findViewById<EditText>(R.id.et_email)
        val etPhone = findViewById<EditText>(R.id.et_phone)
        val tvInitials = findViewById<TextView>(R.id.tv_initials)

        // Make email non-editable
        etEmail.isFocusable = false
        etEmail.isClickable = false
        etEmail.isCursorVisible = false
        etEmail.setBackgroundColor(Color.parseColor("#F3F4F6"))
        etEmail.setTextColor(Color.parseColor("#9CA3AF"))

        val sharedPref = getSharedPreferences("OrthoPref", Context.MODE_PRIVATE)
        val userRole = sharedPref.getString("USER_ROLE", "patient") ?: "patient"
        val userId = sharedPref.getString("USER_ID", "") ?: ""

        etName.setText(sharedPref.getString("USER_NAME", ""))
        
        fun updateInitials(name: String) {
            val initials = name.split(" ")
                .filter { it.isNotEmpty() }
                .map { it[0].uppercaseChar() }
                .take(2)
                .joinToString("")
            tvInitials?.text = if (initials.isNotEmpty()) initials else "--"
        }

        updateInitials(etName.text.toString())

        etName.addTextChangedListener(object : android.text.TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                updateInitials(s.toString())
            }
            override fun afterTextChanged(s: android.text.Editable?) {}
        })

        findViewById<View>(R.id.iv_back)?.setOnClickListener {
            finish()
        }

        findViewById<View>(R.id.btn_save)?.setOnClickListener {
            val name = etName.text.toString()
            val email = etEmail.text.toString()
            val phone = etPhone.text.toString()

            if (name.isEmpty()) {
                Toast.makeText(this, "Name cannot be empty", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            saveProfile(userRole, userId, name, email, phone)
        }
    }

    private fun saveProfile(role: String, id: String, name: String, email: String, phone: String) {
        val request = UpdateProfileRequest(
            patientId = if (role == "patient") id else null,
            clinicianId = if (role == "clinician") id else null,
            name = name,
            email = email,
            phoneNumber = phone
        )

        val call = if (role == "patient") {
            RetrofitClient.service.updatePatientProfile(request)
        } else {
            RetrofitClient.service.updateClinicianProfile(request)
        }

        call.enqueue(object : Callback<GenericResponse> {
            override fun onResponse(call: Call<GenericResponse>, response: Response<GenericResponse>) {
                if (response.isSuccessful) {
                    getSharedPreferences("OrthoPref", Context.MODE_PRIVATE).edit()
                        .putString("USER_NAME", name)
                        .apply()
                    
                    Toast.makeText(this@EditProfileActivity, "Profile updated successfully!", Toast.LENGTH_SHORT).show()
                    finish()
                } else {
                    Toast.makeText(this@EditProfileActivity, "Failed to update profile", Toast.LENGTH_SHORT).show()
                }
            }

            override fun onFailure(call: Call<GenericResponse>, t: Throwable) {
                Log.e("OrthoGuide", "Profile update failed", t)
                Toast.makeText(this@EditProfileActivity, "Network error. Try again.", Toast.LENGTH_SHORT).show()
            }
        })
    }
}
