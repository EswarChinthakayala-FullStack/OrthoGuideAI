package com.yourname.orthoguide.network

import com.google.gson.annotations.SerializedName

data class LoginRequest(
    @SerializedName("user_id") val userId: String,
    @SerializedName("password") val password: String,
    @SerializedName("role") val role: String
)

data class LoginResponse(
    @SerializedName("role") val role: String,
    @SerializedName("user_id") val userId: String,
    @SerializedName("name") val name: String,
    @SerializedName("consent_given") val consentGiven: Boolean? = null,
    @SerializedName("error") val error: String? = null
)

data class ProfileResponse(
    @SerializedName("patient_id") val patientId: String?,
    @SerializedName("clinician_id") val clinicianId: String?,
    @SerializedName("name") val name: String,
    @SerializedName("email") val email: String?,
    @SerializedName("phone_number") val phoneNumber: String?,
    @SerializedName("phone") val phone: String?, // Handling both possible fields from backend
    @SerializedName("role") val role: String? = null,
    @SerializedName("status") val status: String? = null,
    @SerializedName("treatment_stage") val treatmentStage: String? = null,
    @SerializedName("current_tray") val currentTray: Int? = null,
    @SerializedName("total_trays") val totalTrays: Int? = null,
    @SerializedName("compliance") val compliance: Double? = null,
    @SerializedName("doctor_name") val doctorName: String? = null,
    @SerializedName("start_date") val startDate: String? = null
)

data class UpdateProfileRequest(
    @SerializedName("patient_id") val patientId: String? = null,
    @SerializedName("clinician_id") val clinicianId: String? = null,
    @SerializedName("name") val name: String,
    @SerializedName("email") val email: String,
    @SerializedName("phone_number") val phoneNumber: String
)

data class GenericResponse(
    @SerializedName("message") val message: String?,
    @SerializedName("error") val error: String?
)

// Chatbot
data class ChatRequest(
    @SerializedName("message") val message: String,
    @SerializedName("patient_id") val patientId: String
)

data class ChatResponse(
    @SerializedName("answer") val answer: String,
    @SerializedName("source") val source: String?
)

data class ChatHistoryItem(
    @SerializedName("message") val message: String,
    @SerializedName("sender") val sender: String,
    @SerializedName("created_at") val createdAt: String?
)

// Dashboard
data class DashboardResponse(
    @SerializedName("patient_id") val patientId: String?,
    @SerializedName("name") val name: String?,
    @SerializedName("status") val status: String?,
    @SerializedName("treatment_stage") val treatmentStage: String?,
    @SerializedName("current_tray") val currentTray: Int?,
    @SerializedName("total_trays") val totalTrays: Int?,
    @SerializedName("compliance_rate") val complianceRate: Double?,
    @SerializedName("next_appointment") val nextAppointment: NextAppointment?
)

data class NextAppointment(
    @SerializedName("date") val date: String?,
    @SerializedName("time") val time: String?,
    @SerializedName("type") val type: String?,
    @SerializedName("clinician_name") val clinicianName: String?
)

// Notifications
data class NotificationItem(
    @SerializedName("id") val id: Int,
    @SerializedName("type") val type: String,
    @SerializedName("message") val message: String,
    @SerializedName("is_read") val isRead: Boolean,
    @SerializedName("created_at") val createdAt: String?
)

// Appointments
data class AppointmentItem(
    @SerializedName("id") val id: Int?,
    @SerializedName("appointment_date") val date: String,
    @SerializedName("appointment_time") val time: String?,
    @SerializedName("appointment_type") val type: String?,
    @SerializedName("clinician_name") val clinicianName: String?,
    @SerializedName("status") val status: String?,
    @SerializedName("notes") val notes: String?
)

// Report Issue
data class ReportIssueRequest(
    @SerializedName("patient_id") val patientId: String,
    @SerializedName("issue_type") val issueType: String,
    @SerializedName("description") val description: String,
    @SerializedName("photo_url") val photoUrl: String = ""
)

// Care Guide
data class CareGuideItem(
    @SerializedName("title") val title: String,
    @SerializedName("description") val description: String,
    @SerializedName("category") val category: String?
)

// Support Info
data class SupportInfoResponse(
    @SerializedName("admin_phone") val adminPhone: String?,
    @SerializedName("support_email") val supportEmail: String?,
    @SerializedName("app_version") val appVersion: String?
)
