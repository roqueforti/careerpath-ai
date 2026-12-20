import 'user_model.dart';

class MaturityBreakdown {
  const MaturityBreakdown({
    required this.assessmentPoints,
    required this.targetCareerPoints,
    required this.idpPoints,
    required this.evidencePoints,
    required this.totalScore,
  });

  final int assessmentPoints;
  final int targetCareerPoints;
  final int idpPoints;
  final int evidencePoints;
  final int totalScore;

  factory MaturityBreakdown.fromJson(Map<String, dynamic> json) {
    return MaturityBreakdown(
      assessmentPoints: (json['assessmentPoints'] as num?)?.toInt() ?? 0,
      targetCareerPoints: (json['targetCareerPoints'] as num?)?.toInt() ?? 0,
      idpPoints: (json['idpPoints'] as num?)?.toInt() ?? 0,
      evidencePoints: (json['evidencePoints'] as num?)?.toInt() ?? 0,
      totalScore: (json['totalScore'] as num?)?.toInt() ?? 0,
    );
  }
}

class DashboardActiveIdp {
  const DashboardActiveIdp({
    required this.id,
    required this.title,
    required this.progressPercentage,
    required this.activityCount,
    required this.completedCount,
  });

  final String id;
  final String title;
  final int progressPercentage;
  final int activityCount;
  final int completedCount;

  factory DashboardActiveIdp.fromJson(Map<String, dynamic> json) {
    return DashboardActiveIdp(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      progressPercentage: (json['progressPercentage'] as num?)?.toInt() ?? 0,
      activityCount: (json['activityCount'] as num?)?.toInt() ?? 0,
      completedCount: (json['completedCount'] as num?)?.toInt() ?? 0,
    );
  }
}

class RecommendedActivity {
  const RecommendedActivity({
    required this.id,
    required this.pillar,
    required this.title,
    required this.description,
    required this.priority,
    required this.href,
    required this.ctaLabel,
    required this.reason,
  });

  final String id;
  final String pillar;
  final String title;
  final String description;
  final String priority;
  final String href;
  final String ctaLabel;
  final String reason;

  factory RecommendedActivity.fromJson(Map<String, dynamic> json) {
    return RecommendedActivity(
      id: (json['id'] ?? '').toString(),
      pillar: (json['pillar'] ?? 'ASSESS').toString(),
      title: (json['title'] ?? '').toString(),
      description: (json['description'] ?? '').toString(),
      priority: (json['priority'] ?? 'MEDIUM').toString(),
      href: (json['href'] ?? '/assessments').toString(),
      ctaLabel: (json['ctaLabel'] ?? '').toString(),
      reason: (json['reason'] ?? '').toString(),
    );
  }
}

class StudentDashboardData {
  const StudentDashboardData({
    required this.userId,
    required this.studentName,
    this.avatarUrl,
    required this.educationLevel,
    required this.careerStage,
    required this.careerMaturity,
    required this.careerMaturityScore,
    required this.maturityBreakdown,
    required this.profileCompletion,
    required this.onboardingCompleted,
    this.schoolName,
    this.studyProgram,
    this.graduationYear,
    this.careerAspiration,
    this.shortTermGoal,
    required this.assessmentCompleted,
    required this.assessmentCount,
    this.hollandSummary,
    this.targetCareerId,
    this.targetCareerTitle,
    this.targetCareerCategory,
    required this.skillGapCount,
    required this.topSkillGaps,
    this.activeIdp,
    required this.portfolioItemsCount,
    required this.evidenceFilesCount,
    required this.validatedEvidenceCount,
    required this.pendingTasksCount,
    required this.claimedCount,
    required this.evidenceBackedCount,
    required this.mentorValidatedCount,
    required this.recommendedActivities,
    required this.recentNotifications,
  });

  final String userId;
  final String studentName;
  final String? avatarUrl;
  final String educationLevel;
  final String careerStage;
  final String careerMaturity;
  final int careerMaturityScore;
  final MaturityBreakdown maturityBreakdown;
  final int profileCompletion;
  final bool onboardingCompleted;
  final String? schoolName;
  final String? studyProgram;
  final int? graduationYear;
  final String? careerAspiration;
  final String? shortTermGoal;
  final bool assessmentCompleted;
  final int assessmentCount;
  final String? hollandSummary;
  final String? targetCareerId;
  final String? targetCareerTitle;
  final String? targetCareerCategory;
  final int skillGapCount;
  final List<String> topSkillGaps;
  final DashboardActiveIdp? activeIdp;
  final int portfolioItemsCount;
  final int evidenceFilesCount;
  final int validatedEvidenceCount;
  final int pendingTasksCount;
  final int claimedCount;
  final int evidenceBackedCount;
  final int mentorValidatedCount;
  final List<RecommendedActivity> recommendedActivities;
  final List<NotificationItem> recentNotifications;

  String get maturityLevelCode {
    switch (careerMaturity) {
      case 'READY':
        return 'L4';
      case 'DEVELOP':
        return 'L3';
      case 'PLAN':
        return 'L2';
      default:
        return 'L1';
    }
  }

  factory StudentDashboardData.fromJson(Map<String, dynamic> json) {
    final passportCounts = (json['skillPassportCounts'] as Map<String, dynamic>?) ?? {};
    final recsRaw = (json['recommendedActivities'] as List<dynamic>?) ?? const [];
    final notifRaw = (json['recentNotifications'] as List<dynamic>?) ?? const [];
    final gapsRaw = (json['topSkillGaps'] as List<dynamic>?) ?? const [];

    return StudentDashboardData(
      userId: (json['userId'] ?? '').toString(),
      studentName: (json['studentName'] ?? '').toString(),
      avatarUrl: json['avatarUrl']?.toString(),
      educationLevel: (json['educationLevel'] ?? 'MAHASISWA').toString(),
      careerStage: (json['careerStage'] ?? 'EXPLORE').toString(),
      careerMaturity: (json['careerMaturity'] ?? 'EXPLORE').toString(),
      careerMaturityScore: (json['careerMaturityScore'] as num?)?.toInt() ?? 0,
      maturityBreakdown: MaturityBreakdown.fromJson(
        (json['maturityBreakdown'] as Map<String, dynamic>?) ?? const {},
      ),
      profileCompletion: (json['profileCompletion'] as num?)?.toInt() ?? 0,
      onboardingCompleted: json['onboardingCompleted'] == true,
      schoolName: json['schoolName']?.toString(),
      studyProgram: json['studyProgram']?.toString(),
      graduationYear: (json['graduationYear'] as num?)?.toInt(),
      careerAspiration: json['careerAspiration']?.toString(),
      shortTermGoal: json['shortTermGoal']?.toString(),
      assessmentCompleted: json['assessmentCompleted'] == true,
      assessmentCount: (json['assessmentCount'] as num?)?.toInt() ?? 0,
      hollandSummary: json['hollandSummary']?.toString(),
      targetCareerId: json['targetCareerId']?.toString(),
      targetCareerTitle: json['targetCareerTitle']?.toString(),
      targetCareerCategory: json['targetCareerCategory']?.toString(),
      skillGapCount: (json['skillGapCount'] as num?)?.toInt() ?? 0,
      topSkillGaps: gapsRaw.map((e) => e.toString()).toList(),
      activeIdp: json['activeIdp'] is Map<String, dynamic>
          ? DashboardActiveIdp.fromJson(json['activeIdp'] as Map<String, dynamic>)
          : null,
      portfolioItemsCount: (json['portfolioItemsCount'] as num?)?.toInt() ?? 0,
      evidenceFilesCount: (json['evidenceFilesCount'] as num?)?.toInt() ?? 0,
      validatedEvidenceCount: (json['validatedEvidenceCount'] as num?)?.toInt() ?? 0,
      pendingTasksCount: (json['pendingTasksCount'] as num?)?.toInt() ?? 0,
      claimedCount: (passportCounts['claimed'] as num?)?.toInt() ?? 0,
      evidenceBackedCount: (passportCounts['evidenceBacked'] as num?)?.toInt() ?? 0,
      mentorValidatedCount: (passportCounts['mentorValidated'] as num?)?.toInt() ?? 0,
      recommendedActivities: recsRaw
          .whereType<Map<String, dynamic>>()
          .map(RecommendedActivity.fromJson)
          .toList(),
      recentNotifications: notifRaw
          .whereType<Map<String, dynamic>>()
          .map(NotificationItem.fromJson)
          .toList(),
    );
  }
}
