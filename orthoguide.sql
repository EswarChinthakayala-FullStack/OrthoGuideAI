-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Mar 22, 2026 at 08:59 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `orthoguide`
--
CREATE DATABASE IF NOT EXISTS `orthoguide` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `orthoguide`;

-- --------------------------------------------------------

--
-- Table structure for table `admin`
--
-- Creation: Mar 22, 2026 at 05:05 AM
-- Last update: Mar 22, 2026 at 05:12 AM
--

DROP TABLE IF EXISTS `admin`;
CREATE TABLE `admin` (
  `id` int(11) NOT NULL,
  `admin_id` varchar(50) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `name` varchar(100) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `phone_number` varchar(15) DEFAULT NULL,
  `role` varchar(50) DEFAULT 'Administrator',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONSHIPS FOR TABLE `admin`:
--

--
-- Dumping data for table `admin`
--

INSERT INTO `admin` (`id`, `admin_id`, `password`, `name`, `email`, `phone_number`, `role`, `created_at`) VALUES
(1, 'admin', '$2b$12$ywEnNr4BEIRWWcaqrgeWP.KHvOyAtUp9CaXe0FYfU/R/Ri0ZGk1x6', 'System Admin', 'admin@orthoguide.com', '9876543210', 'Administrator', '2026-03-22 10:42:17'),
(7, 'A302', '$2b$12$Nqos466Fk8JxIqEwEQq7uORM15v2rRAapGP8L0vDhQtM8eu4AqS9C', 'Dummy Admin', 'test_admin@orthoguide.com', '1112223333', 'Administrator', '2026-03-22 10:42:17');

-- --------------------------------------------------------

--
-- Table structure for table `appointment`
--
-- Creation: Mar 21, 2026 at 08:55 AM
-- Last update: Mar 22, 2026 at 08:29 AM
--

DROP TABLE IF EXISTS `appointment`;
CREATE TABLE `appointment` (
  `id` int(11) NOT NULL,
  `patient_id` varchar(50) DEFAULT NULL,
  `clinician_id` varchar(50) DEFAULT NULL,
  `appointment_date` date DEFAULT NULL,
  `appointment_time` varchar(20) DEFAULT NULL,
  `appointment_type` varchar(50) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `status` varchar(50) DEFAULT 'confirmed',
  `tbd` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONSHIPS FOR TABLE `appointment`:
--

--
-- Dumping data for table `appointment`
--

INSERT INTO `appointment` (`id`, `patient_id`, `clinician_id`, `appointment_date`, `appointment_time`, `appointment_type`, `notes`, `status`, `tbd`) VALUES
(2, 'P003', 'CL001', '2026-03-15', '10:30', 'Regular Checkup', 'Initial consultation', 'scheduled', 0),
(3, 'P206', 'C202', '2026-03-22', '10:00', 'Checkup', NULL, 'scheduled', 0);

-- --------------------------------------------------------

--
-- Table structure for table `app_settings`
--
-- Creation: Mar 22, 2026 at 03:47 AM
-- Last update: Mar 22, 2026 at 03:47 AM
--

DROP TABLE IF EXISTS `app_settings`;
CREATE TABLE `app_settings` (
  `id` int(11) NOT NULL,
  `clinic_phone` varchar(20) DEFAULT NULL,
  `support_email` varchar(100) DEFAULT NULL,
  `admin_phone` varchar(20) DEFAULT NULL,
  `admin_email` varchar(100) DEFAULT NULL,
  `system_support_email` varchar(100) DEFAULT NULL,
  `system_version` varchar(20) DEFAULT NULL,
  `clinic_name` varchar(100) DEFAULT NULL,
  `enable_public_registration` tinyint(1) DEFAULT 0,
  `ai_diagnostic_assistant` tinyint(1) DEFAULT 1,
  `sms_reminders` tinyint(1) DEFAULT 1,
  `maintenance_mode` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONSHIPS FOR TABLE `app_settings`:
--

--
-- Dumping data for table `app_settings`
--

INSERT INTO `app_settings` (`id`, `clinic_phone`, `support_email`, `admin_phone`, `admin_email`, `system_support_email`, `system_version`, `clinic_name`, `enable_public_registration`, `ai_diagnostic_assistant`, `sms_reminders`, `maintenance_mode`) VALUES
(1, '+91 98765 43210', 'support@orthoguide.com', '+91 98765 43210', 'admin@orthoguide.com', 'support-admin@orthoguide.com', '2.5.0', 'OrthoGuide Clinic', 0, 1, 1, 0);

-- --------------------------------------------------------

--
-- Table structure for table `chat_message`
--
-- Creation: Mar 22, 2026 at 02:03 PM
-- Last update: Mar 22, 2026 at 02:27 PM
--

DROP TABLE IF EXISTS `chat_message`;
CREATE TABLE `chat_message` (
  `id` int(11) NOT NULL,
  `patient_id` varchar(50) NOT NULL,
  `message` text NOT NULL,
  `response` text NOT NULL,
  `source` varchar(20) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONSHIPS FOR TABLE `chat_message`:
--

--
-- Dumping data for table `chat_message`
--

INSERT INTO `chat_message` (`id`, `patient_id`, `message`, `response`, `source`, `created_at`) VALUES
(1, 'P102', 'hi', 'Hi there! 👋 Welcome to OrthoGuide. How can I help you today with your aligner treatment, oral hygiene, appointments, or general orthodontic care? 😊', 'llm', '2026-03-22 14:27:23');

-- --------------------------------------------------------

--
-- Table structure for table `clinician`
--
-- Creation: Mar 22, 2026 at 09:10 AM
-- Last update: Mar 22, 2026 at 09:10 AM
--

DROP TABLE IF EXISTS `clinician`;
CREATE TABLE `clinician` (
  `id` int(11) NOT NULL,
  `clinician_id` varchar(50) NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `phone_number` varchar(15) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `role` varchar(50) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `clinic_address` varchar(255) DEFAULT NULL,
  `license_number` varchar(50) DEFAULT NULL,
  `specialization` varchar(100) DEFAULT 'Orthodontics'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONSHIPS FOR TABLE `clinician`:
--

--
-- Dumping data for table `clinician`
--

INSERT INTO `clinician` (`id`, `clinician_id`, `name`, `phone_number`, `password`, `is_active`, `role`, `email`, `created_at`, `clinic_address`, `license_number`, `specialization`) VALUES
(4, 'C202', 'Dr. Dummy', '4445556666', '$2b$12$jzLUyEXCK2eBcxj8GbD1heiFN9D3FF9Tm9R2JwxxBeB9oQayZqT66', 1, 'Orthodontist', 'test_clinician@orthoguide.com', '2026-03-22 10:42:17', NULL, NULL, 'Orthodontics');

-- --------------------------------------------------------

--
-- Table structure for table `issue_report`
--
-- Creation: Mar 21, 2026 at 07:40 PM
-- Last update: Mar 22, 2026 at 07:24 PM
--

DROP TABLE IF EXISTS `issue_report`;
CREATE TABLE `issue_report` (
  `id` int(11) NOT NULL,
  `patient_id` varchar(50) DEFAULT NULL,
  `issue_type` varchar(100) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `photo_url` varchar(255) DEFAULT NULL,
  `status` varchar(50) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONSHIPS FOR TABLE `issue_report`:
--

--
-- Dumping data for table `issue_report`
--

INSERT INTO `issue_report` (`id`, `patient_id`, `issue_type`, `description`, `photo_url`, `status`, `created_at`) VALUES
(1, 'P102', 'Loose Bracket, Poking Wire, Lost Aligner, Severe Pain, Swollen Gums, Broken Appliance', 'Severity: 1 (Mild). Reported via Mobile App: Loose Bracket, Poking Wire, Lost Aligner, Severe Pain, Swollen Gums, Broken Appliance', '', 'Pending', '2026-03-22 19:24:03');

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_otp`
--
-- Creation: Mar 21, 2026 at 08:55 AM
-- Last update: Mar 22, 2026 at 07:44 PM
--

DROP TABLE IF EXISTS `password_reset_otp`;
CREATE TABLE `password_reset_otp` (
  `id` int(11) NOT NULL,
  `email` varchar(100) NOT NULL,
  `otp` varchar(6) NOT NULL,
  `expires_at` datetime NOT NULL,
  `verified` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONSHIPS FOR TABLE `password_reset_otp`:
--

--
-- Dumping data for table `password_reset_otp`
--

INSERT INTO `password_reset_otp` (`id`, `email`, `otp`, `expires_at`, `verified`) VALUES
(3, 'ravitejareddy1866@gmail.com', '644317', '2026-03-11 05:08:09', 0);

-- --------------------------------------------------------

--
-- Table structure for table `patient`
--
-- Creation: Mar 22, 2026 at 08:43 AM
-- Last update: Mar 22, 2026 at 07:44 PM
--

DROP TABLE IF EXISTS `patient`;
CREATE TABLE `patient` (
  `id` int(11) NOT NULL,
  `patient_id` varchar(50) NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `phone_number` varchar(15) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `created_by_clinician` varchar(50) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'on track',
  `is_active` tinyint(1) DEFAULT 1,
  `treatment_stage` varchar(100) DEFAULT 'Pre-treatment',
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `notes` text DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `current_tray` int(11) DEFAULT 1,
  `total_trays` int(11) DEFAULT 24,
  `compliance_rate` float DEFAULT 98,
  `start_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `address` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONSHIPS FOR TABLE `patient`:
--

--
-- Dumping data for table `patient`
--

INSERT INTO `patient` (`id`, `patient_id`, `name`, `phone_number`, `email`, `password`, `created_by_clinician`, `status`, `is_active`, `treatment_stage`, `updated_at`, `notes`, `created_at`, `current_tray`, `total_trays`, `compliance_rate`, `start_date`, `address`) VALUES
(1, 'P001', 'Ravi ', '6304085650', 'ravitejareddy1866@gmail.com', '$2b$12$ZzCtx0vgTPK/rIU6KcYi2ucLj.bKAYD8BIbKbmz4M8e/Hps24yz1q', 'CL001', 'attention', 1, 'Bite Correction', '2026-03-22 05:12:17', NULL, '2026-03-22 10:42:17', 1, 24, 98, '2026-03-22 06:09:51', NULL),
(8, 'P102', 'Dummy Patient', '7778889999', 'test_patient@orthoguide.com', '$2b$12$N4oKe5MaysFSMFOqihQ.wegFBIRJC1mPbEuk92.GzdNyTDmAqJWt2', NULL, 'on track', 1, 'Pre-treatment', '2026-03-22 00:33:12', NULL, '2026-03-22 10:42:17', 1, 24, 98, '2026-03-22 06:09:51', NULL),
(9, 'P206', 'Eswar', '+919100816087', 'eswar@example.com', '$2b$12$jz8EPqMTEnHbYPFtK6Wp/OKGhS8rl/ix0bRxpxHcZNkKs4oapmBHa', 'C202', 'On Track', 1, 'Pre-treatment', '2026-03-22 02:59:07', NULL, '2026-03-22 08:29:07', 1, 24, 98, '2026-03-22 02:59:07', NULL),
(10, 'P202', 'Eswar Chinthakayala', '9999888899', 'eswarchinthakayala2004@gmail.com', '$2b$12$.fA880P8HbIT8cf.z60ZcexXWZHs47ny/9T3lDuNDnVOt3AbcycgC', 'C202', 'On Track', 1, 'Pre-treatment', '2026-03-22 14:14:29', NULL, '2026-03-22 19:25:18', 1, 24, 98, '2026-03-22 13:55:18', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `patient_chat_history`
--
-- Creation: Mar 21, 2026 at 08:55 AM
-- Last update: Mar 22, 2026 at 07:23 PM
--

DROP TABLE IF EXISTS `patient_chat_history`;
CREATE TABLE `patient_chat_history` (
  `id` int(11) NOT NULL,
  `patient_id` varchar(50) NOT NULL,
  `message` text NOT NULL,
  `sender` enum('patient','bot') NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONSHIPS FOR TABLE `patient_chat_history`:
--

--
-- Dumping data for table `patient_chat_history`
--

INSERT INTO `patient_chat_history` (`id`, `patient_id`, `message`, `sender`, `created_at`) VALUES
(1, 'P102', 'hi', 'patient', '2026-03-22 14:56:29'),
(2, 'P102', 'Hello! 😊 Welcome to OrthoGuide. I\'m here to help with your aligner treatment questions, oral hygiene tips, appointment scheduling, or any orthodontic care needs. Just let me know how I can assist!', 'bot', '2026-03-22 14:56:29'),
(3, 'P102', 'hi', 'patient', '2026-03-22 14:59:05'),
(4, 'P102', 'Welcome! 😊 I\'m your OrthoGuide AI assistant here to help with aligner treatment questions, oral hygiene tips, appointment scheduling, and general orthodontic care. Just ask anything—no medical advice, though (always consult your clinician for that!). How can I support you today?', 'bot', '2026-03-22 14:59:05'),
(5, 'P102', 'tell me about the orthoguide', 'patient', '2026-03-22 15:03:04'),
(6, 'P102', 'Hi there! 👋 I\'m the friendly AI assistant for **OrthoGuide Dental Clinic**—your go-to hub for orthodontic care, aligner treatment, and dental wellness.  \n\nHere’s what we do:  \n✅ **Aligner treatment** (like Invisalign®-style clear aligners)  \n✅ **Oral hygiene tips** for patients in treatment  \n✅ **Appointment scheduling** and treatment tracking  \n✅ **General orthodontic advice** (always *with* your clinician’s guidance)  \n\nIf you have questions about your aligners, daily care, appointments, or ortho health—just ask! 😊  \n*Note: I’m not a clinician, so for medical advice, always consult your OrthoGuide dentist or orthodontist.*  \n\nHow can I help you today? 🌟', 'bot', '2026-03-22 15:03:04'),
(7, 'P102', 'Hi', 'patient', '2026-03-22 19:21:21'),
(8, 'P102', 'Hello! I\'m your OrthoGuide assistant. How can I help you today? You can ask about braces care, pain, food, cleaning, or treatment.', 'bot', '2026-03-22 19:21:21'),
(9, 'P102', 'How are you', 'patient', '2026-03-22 19:23:00'),
(10, 'P102', 'Hi there! 😊 I\'m OrthoGuide\'s AI assistant—happy to help with your aligner questions, oral hygiene tips, appointments, or ortho care! How can I support you today? (Just say \"How do I...\" or \"When do I...\" for quick answers!)', 'bot', '2026-03-22 19:23:00');

-- --------------------------------------------------------

--
-- Table structure for table `patient_consent`
--
-- Creation: Mar 21, 2026 at 08:55 AM
--

DROP TABLE IF EXISTS `patient_consent`;
CREATE TABLE `patient_consent` (
  `id` int(11) NOT NULL,
  `patient_id` varchar(50) DEFAULT NULL,
  `consent_given` tinyint(1) DEFAULT NULL,
  `consent_date` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONSHIPS FOR TABLE `patient_consent`:
--

--
-- Dumping data for table `patient_consent`
--

INSERT INTO `patient_consent` (`id`, `patient_id`, `consent_given`, `consent_date`) VALUES
(1, 'P001', 1, '2026-03-11 05:21:51');

-- --------------------------------------------------------

--
-- Table structure for table `patient_notifications`
--
-- Creation: Mar 21, 2026 at 08:55 AM
-- Last update: Mar 22, 2026 at 10:19 AM
--

DROP TABLE IF EXISTS `patient_notifications`;
CREATE TABLE `patient_notifications` (
  `id` int(11) NOT NULL,
  `patient_id` varchar(50) NOT NULL,
  `type` enum('oral_hygiene','appliance_care','appointment','report_issue') NOT NULL,
  `message` text NOT NULL,
  `related_appointment_id` int(11) DEFAULT NULL,
  `report_severity` int(11) DEFAULT NULL,
  `clinician_label` enum('attention','critical') DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONSHIPS FOR TABLE `patient_notifications`:
--

--
-- Dumping data for table `patient_notifications`
--

INSERT INTO `patient_notifications` (`id`, `patient_id`, `type`, `message`, `related_appointment_id`, `report_severity`, `clinician_label`, `is_read`, `created_at`) VALUES
(1, 'P206', 'appointment', 'hi', NULL, NULL, NULL, 0, '2026-03-22 10:19:03');

-- --------------------------------------------------------

--
-- Table structure for table `patient_notification_settings`
--
-- Creation: Mar 21, 2026 at 08:55 AM
--

DROP TABLE IF EXISTS `patient_notification_settings`;
CREATE TABLE `patient_notification_settings` (
  `id` int(11) NOT NULL,
  `patient_id` varchar(50) NOT NULL,
  `oral_hygiene` tinyint(1) DEFAULT 1,
  `appliance_care` tinyint(1) DEFAULT 1,
  `appointment` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONSHIPS FOR TABLE `patient_notification_settings`:
--

-- --------------------------------------------------------

--
-- Table structure for table `treatment_history`
--
-- Creation: Mar 21, 2026 at 08:55 AM
--

DROP TABLE IF EXISTS `treatment_history`;
CREATE TABLE `treatment_history` (
  `id` int(11) NOT NULL,
  `patient_id` varchar(50) DEFAULT NULL,
  `stage` varchar(100) DEFAULT NULL,
  `status` varchar(50) DEFAULT NULL,
  `updated_by` varchar(50) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `stage_order` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONSHIPS FOR TABLE `treatment_history`:
--

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin`
--
ALTER TABLE `admin`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `admin_id` (`admin_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `appointment`
--
ALTER TABLE `appointment`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_patient_appointment` (`patient_id`),
  ADD KEY `idx_patient_date` (`patient_id`,`appointment_date`);

--
-- Indexes for table `app_settings`
--
ALTER TABLE `app_settings`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `chat_message`
--
ALTER TABLE `chat_message`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `clinician`
--
ALTER TABLE `clinician`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `clinician_id` (`clinician_id`);

--
-- Indexes for table `issue_report`
--
ALTER TABLE `issue_report`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `password_reset_otp`
--
ALTER TABLE `password_reset_otp`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `patient`
--
ALTER TABLE `patient`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `patient_id` (`patient_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `patient_chat_history`
--
ALTER TABLE `patient_chat_history`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `patient_consent`
--
ALTER TABLE `patient_consent`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `patient_notifications`
--
ALTER TABLE `patient_notifications`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `patient_notification_settings`
--
ALTER TABLE `patient_notification_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `patient_id` (`patient_id`);

--
-- Indexes for table `treatment_history`
--
ALTER TABLE `treatment_history`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin`
--
ALTER TABLE `admin`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `appointment`
--
ALTER TABLE `appointment`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `app_settings`
--
ALTER TABLE `app_settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `chat_message`
--
ALTER TABLE `chat_message`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `clinician`
--
ALTER TABLE `clinician`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `issue_report`
--
ALTER TABLE `issue_report`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `password_reset_otp`
--
ALTER TABLE `password_reset_otp`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `patient`
--
ALTER TABLE `patient`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `patient_chat_history`
--
ALTER TABLE `patient_chat_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `patient_consent`
--
ALTER TABLE `patient_consent`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `patient_notifications`
--
ALTER TABLE `patient_notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `patient_notification_settings`
--
ALTER TABLE `patient_notification_settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `treatment_history`
--
ALTER TABLE `treatment_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
