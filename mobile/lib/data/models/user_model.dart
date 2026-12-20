class UserSession {
  const UserSession({
    required this.id,
    required this.email,
    required this.fullName,
    required this.role,
    this.avatarUrl,
    this.educationLevel,
    this.careerMaturity,
    this.emailVerified = false,
    this.onboardingCompleted = false,
  });

  final String id;
  final String email;
  final String fullName;
  final String role;
  final String? avatarUrl;
  final String? educationLevel;
  final String? careerMaturity;
  final bool emailVerified;
  final bool onboardingCompleted;

  bool get isMentor => role == 'MENTOR';
  bool get isAdmin => role == 'PLATFORM_ADMIN' || role == 'INSTITUTION_ADMIN';

  UserSession copyWith({
    String? fullName,
    String? avatarUrl,
    String? educationLevel,
    String? careerMaturity,
    bool? emailVerified,
    bool? onboardingCompleted,
  }) {
    return UserSession(
      id: id,
      email: email,
      fullName: fullName ?? this.fullName,
      role: role,
      avatarUrl: avatarUrl ?? this.avatarUrl,
      educationLevel: educationLevel ?? this.educationLevel,
      careerMaturity: careerMaturity ?? this.careerMaturity,
      emailVerified: emailVerified ?? this.emailVerified,
      onboardingCompleted: onboardingCompleted ?? this.onboardingCompleted,
    );
  }

  factory UserSession.fromJson(Map<String, dynamic> json) {
    return UserSession(
      id: (json['id'] ?? '').toString(),
      email: (json['email'] ?? '').toString(),
      fullName: (json['fullName'] ?? json['full_name'] ?? '').toString(),
      role: (json['role'] ?? 'STUDENT').toString(),
      avatarUrl: json['avatarUrl']?.toString(),
      educationLevel: json['educationLevel']?.toString(),
      careerMaturity: json['careerMaturity']?.toString(),
      emailVerified: json['emailVerified'] == true,
      onboardingCompleted: json['onboardingCompleted'] == true,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'email': email,
        'fullName': fullName,
        'role': role,
        'avatarUrl': avatarUrl,
        'educationLevel': educationLevel,
        'careerMaturity': careerMaturity,
        'emailVerified': emailVerified,
        'onboardingCompleted': onboardingCompleted,
      };
}

class NotificationItem {
  const NotificationItem({
    required this.id,
    required this.type,
    required this.title,
    required this.message,
    this.linkUrl,
    required this.isRead,
    required this.createdAt,
  });

  final String id;
  final String type;
  final String title;
  final String message;
  final String? linkUrl;
  final bool isRead;
  final String createdAt;

  NotificationItem copyWith({bool? isRead}) {
    return NotificationItem(
      id: id,
      type: type,
      title: title,
      message: message,
      linkUrl: linkUrl,
      isRead: isRead ?? this.isRead,
      createdAt: createdAt,
    );
  }

  factory NotificationItem.fromJson(Map<String, dynamic> json) {
    return NotificationItem(
      id: (json['id'] ?? '').toString(),
      type: (json['type'] ?? 'INFO').toString(),
      title: (json['title'] ?? '').toString(),
      message: (json['message'] ?? '').toString(),
      linkUrl: json['linkUrl']?.toString(),
      isRead: json['isRead'] == true || json['isRead'] == 1,
      createdAt: (json['createdAt'] ?? '').toString(),
    );
  }
}

class UserProfileDetail {
  const UserProfileDetail({
    required this.id,
    required this.email,
    required this.fullName,
    required this.role,
    this.avatarUrl,
    this.phone = '',
    this.location = '',
    this.bio = '',
    this.educationLevel = 'MAHASISWA',
    this.careerStage = 'DEVELOP',
    this.careerMaturity = 'EXPLORE',
    this.careerMaturityScore = 0,
    this.schoolName = '',
    this.studyProgram = '',
    this.graduationYear,
    this.interests = '',
    this.preferredFields = '',
    this.initialCareerInterests = '',
    this.studyGoal = '',
    this.careerAspiration = '',
    this.shortTermGoal = '',
    this.longTermGoal = '',
    this.existingSkills = '',
    this.projectsSummary = '',
    this.experienceSummary = '',
    this.certificationsSummary = '',
    this.onboardingCompleted = false,
    this.onboardingStep = 1,
    this.profileCompletion = 0,
  });

  final String id;
  final String email;
  final String fullName;
  final String role;
  final String? avatarUrl;
  final String phone;
  final String location;
  final String bio;
  final String educationLevel;
  final String careerStage;
  final String careerMaturity;
  final int careerMaturityScore;
  final String schoolName;
  final String studyProgram;
  final int? graduationYear;
  final String interests;
  final String preferredFields;
  final String initialCareerInterests;
  final String studyGoal;
  final String careerAspiration;
  final String shortTermGoal;
  final String longTermGoal;
  final String existingSkills;
  final String projectsSummary;
  final String experienceSummary;
  final String certificationsSummary;
  final bool onboardingCompleted;
  final int onboardingStep;
  final int profileCompletion;

  factory UserProfileDetail.fromJson(Map<String, dynamic> json) {
    return UserProfileDetail(
      id: (json['id'] ?? '').toString(),
      email: (json['email'] ?? '').toString(),
      fullName: (json['fullName'] ?? json['full_name'] ?? '').toString(),
      role: (json['role'] ?? 'STUDENT').toString(),
      avatarUrl: json['avatarUrl']?.toString(),
      phone: (json['phone'] ?? '').toString(),
      location: (json['location'] ?? '').toString(),
      bio: (json['bio'] ?? '').toString(),
      educationLevel: (json['educationLevel'] ?? 'MAHASISWA').toString(),
      careerStage: (json['careerStage'] ?? 'DEVELOP').toString(),
      careerMaturity: (json['careerMaturity'] ?? 'EXPLORE').toString(),
      careerMaturityScore: (json['careerMaturityScore'] as num?)?.toInt() ?? 0,
      schoolName: (json['schoolName'] ?? '').toString(),
      studyProgram: (json['studyProgram'] ?? '').toString(),
      graduationYear: (json['graduationYear'] as num?)?.toInt(),
      interests: (json['interests'] ?? '').toString(),
      preferredFields: (json['preferredFields'] ?? '').toString(),
      initialCareerInterests: (json['initialCareerInterests'] ?? '').toString(),
      studyGoal: (json['studyGoal'] ?? '').toString(),
      careerAspiration: (json['careerAspiration'] ?? '').toString(),
      shortTermGoal: (json['shortTermGoal'] ?? '').toString(),
      longTermGoal: (json['longTermGoal'] ?? '').toString(),
      existingSkills: (json['existingSkills'] ?? '').toString(),
      projectsSummary: (json['projectsSummary'] ?? '').toString(),
      experienceSummary: (json['experienceSummary'] ?? '').toString(),
      certificationsSummary: (json['certificationsSummary'] ?? '').toString(),
      onboardingCompleted: json['onboardingCompleted'] == true || json['onboardingCompleted'] == 1,
      onboardingStep: (json['onboardingStep'] as num?)?.toInt() ?? 1,
      profileCompletion: (json['profileCompletion'] as num?)?.toInt() ?? 0,
    );
  }
}

class UserAccountSettings {
  const UserAccountSettings({
    this.preferredLanguage = 'id',
    this.emailNotifications = true,
    this.deadlineReminders = true,
    this.mentorNotifications = true,
    this.opportunityAlerts = true,
    this.profileVisibility = 'MENTORS_ONLY',
    this.aiContextEnabled = true,
  });

  final String preferredLanguage;
  final bool emailNotifications;
  final bool deadlineReminders;
  final bool mentorNotifications;
  final bool opportunityAlerts;
  final String profileVisibility;
  final bool aiContextEnabled;

  factory UserAccountSettings.fromJson(Map<String, dynamic> json) {
    return UserAccountSettings(
      preferredLanguage: (json['preferredLanguage'] ?? 'id').toString(),
      emailNotifications: json['emailNotifications'] != false,
      deadlineReminders: json['deadlineReminders'] != false,
      mentorNotifications: json['mentorNotifications'] != false,
      opportunityAlerts: json['opportunityAlerts'] != false,
      profileVisibility: (json['profileVisibility'] ?? 'MENTORS_ONLY').toString(),
      aiContextEnabled: json['aiContextEnabled'] != false,
    );
  }

  Map<String, dynamic> toJson() => {
        'preferredLanguage': preferredLanguage,
        'emailNotifications': emailNotifications,
        'deadlineReminders': deadlineReminders,
        'mentorNotifications': mentorNotifications,
        'opportunityAlerts': opportunityAlerts,
        'profileVisibility': profileVisibility,
        'aiContextEnabled': aiContextEnabled,
      };
}
