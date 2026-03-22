package com.yourname.orthoguide

import android.content.Intent
import android.os.Bundle
import android.widget.EditText
import android.widget.ImageView
import android.widget.RadioGroup
import android.widget.Toast
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import com.google.android.material.button.MaterialButton
import com.yourname.orthoguide.network.GenericResponse
import com.yourname.orthoguide.network.RetrofitClient
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class SignupActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_signup)

        val ivBack = findViewById<ImageView>(R.id.iv_back_signup)
        val etName = findViewById<EditText>(R.id.et_signup_name)
        val etEmail = findViewById<EditText>(R.id.et_signup_email)
        val etPassword = findViewById<EditText>(R.id.et_signup_password)
        val rgRole = findViewById<RadioGroup>(R.id.rg_role)
        val btnSignup = findViewById<MaterialButton>(R.id.btn_signup)

        ivBack.setOnClickListener {
            finish()
        }

        btnSignup.setOnClickListener {
            val name = etName.text.toString().trim()
            val email = etEmail.text.toString().trim()
            val password = etPassword.text.toString().trim()
            val role = if (rgRole.checkedRadioButtonId == R.id.rb_clinician) "clinician" else "patient"

            if (name.isEmpty() || email.isEmpty() || password.isEmpty()) {
                Toast.makeText(this, "Please fill in all fields", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            btnSignup.isEnabled = false
            btnSignup.text = "Sending OTP..."

            val payload = mapOf(
                "email" to email,
                "action" to "signup"
            )

            RetrofitClient.service.sendOtp(payload).enqueue(object : Callback<GenericResponse> {
                override fun onResponse(call: Call<GenericResponse>, response: Response<GenericResponse>) {
                    btnSignup.isEnabled = true
                    btnSignup.text = "Sign Up"
                    if (response.isSuccessful) {
                        Toast.makeText(this@SignupActivity, "OTP sent to $email", Toast.LENGTH_SHORT).show()
                        val intent = Intent(this@SignupActivity, VerifyOtpActivity::class.java)
                        intent.putExtra("EMAIL", email)
                        intent.putExtra("ACTION", "signup")
                        intent.putExtra("NAME", name)
                        intent.putExtra("PASSWORD", password)
                        intent.putExtra("ROLE", role)
                        startActivity(intent)
                    } else {
                        Toast.makeText(this@SignupActivity, "Failed to send OTP", Toast.LENGTH_SHORT).show()
                    }
                }

                override fun onFailure(call: Call<GenericResponse>, t: Throwable) {
                    btnSignup.isEnabled = true
                    btnSignup.text = "Sign Up"
                    Toast.makeText(this@SignupActivity, "Network Error", Toast.LENGTH_SHORT).show()
                }
            })
        }
    }
}
