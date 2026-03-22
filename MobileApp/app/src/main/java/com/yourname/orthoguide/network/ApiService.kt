package com.yourname.orthoguide.network

import retrofit2.Call
import retrofit2.http.*

interface ApiService {
    @POST("/login")
    fun login(@Body request: LoginRequest): Call<LoginResponse>

    @GET("/patient/profile/{id}")
    fun getPatientProfile(@Path("id") id: String): Call<ProfileResponse>
    
    @GET("/clinician/profile/{id}")
    fun getClinicianProfile(@Path("id") id: String): Call<ProfileResponse>

    @POST("/patient/update_profile")
    fun updatePatientProfile(@Body request: UpdateProfileRequest): Call<GenericResponse>
    
    @POST("/clinician/update_profile")
    fun updateClinicianProfile(@Body request: UpdateProfileRequest): Call<GenericResponse>

    @POST("/patient/chatbot")
    fun patientChatbot(@Body request: ChatRequest): Call<ChatResponse>

    @GET("/patient/chat_history/{id}")
    fun getChatHistory(@Path("id") id: String): Call<List<ChatHistoryItem>>

    @GET("/patient/dashboard/{id}")
    fun getPatientDashboard(@Path("id") id: String): Call<DashboardResponse>

    @GET("/patient/notifications/{id}")
    fun getPatientNotifications(@Path("id") id: String): Call<List<NotificationItem>>

    @POST("/patient/notification/read/{id}")
    fun markNotificationRead(@Path("id") id: Int): Call<GenericResponse>

    @GET("/patient/appointments/{id}")
    fun getPatientAppointments(@Path("id") id: String): Call<List<AppointmentItem>>

    @POST("/patient/report_issue")
    fun reportIssue(@Body request: ReportIssueRequest): Call<GenericResponse>

    @GET("/patient/care_guide/{id}")
    fun getPatientCareGuide(@Path("id") id: String): Call<List<CareGuideItem>>

    @GET("/system/support")
    fun getSupportInfo(): Call<SupportInfoResponse>
    
    @POST("/patient/update_consent")
    fun updateConsent(@Body request: Map<String, Any>): Call<GenericResponse>

    @POST("/send_otp")
    fun sendOtp(@Body request: Map<String, String>): Call<GenericResponse>

    @POST("/verify_otp")
    fun verifyOtp(@Body request: Map<String, String>): Call<GenericResponse>

    @POST("/reset_password")
    fun resetPassword(@Body request: Map<String, String>): Call<GenericResponse>

    @POST("/signup")
    fun signup(@Body request: Map<String, String>): Call<GenericResponse>
}
