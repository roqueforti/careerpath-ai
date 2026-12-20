class CompetencyCatalogItem {
  const CompetencyCatalogItem({
    required this.id,
    required this.code,
    required this.name,
    required this.category,
  });

  final String id;
  final String code;
  final String name;
  final String category;

  factory CompetencyCatalogItem.fromJson(Map<String, dynamic> json) {
    return CompetencyCatalogItem(
      id: (json['id'] ?? '').toString(),
      code: (json['code'] ?? '').toString(),
      name: (json['name'] ?? '').toString(),
      category: (json['category'] ?? '').toString(),
    );
  }
}

class IdpGoal {
  const IdpGoal({
    required this.id,
    required this.title,
    this.targetCompetency,
    required this.metric,
    required this.status,
  });

  final String id;
  final String title;
  final String? targetCompetency;
  final String metric;
  final String status;

  factory IdpGoal.fromJson(Map<String, dynamic> json) {
    return IdpGoal(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      targetCompetency: json['targetCompetency']?.toString(),
      metric: (json['metric'] ?? '').toString(),
      status: (json['status'] ?? 'ACTIVE').toString(),
    );
  }
}

class IdpActivity {
  const IdpActivity({
    required this.id,
    required this.planId,
    this.competencyId,
    this.competencyName,
    required this.title,
    required this.description,
    required this.priority,
    required this.targetDate,
    required this.status,
    required this.successIndicators,
  });

  final String id;
  final String planId;
  final String? competencyId;
  final String? competencyName;
  final String title;
  final String description;
  final String priority;
  final String targetDate;
  final String status;
  final String successIndicators;

  factory IdpActivity.fromJson(Map<String, dynamic> json) {
    return IdpActivity(
      id: (json['id'] ?? '').toString(),
      planId: (json['planId'] ?? '').toString(),
      competencyId: json['competencyId']?.toString(),
      competencyName: json['competencyName']?.toString(),
      title: (json['title'] ?? '').toString(),
      description: (json['description'] ?? '').toString(),
      priority: (json['priority'] ?? 'MEDIUM').toString(),
      targetDate: (json['targetDate'] ?? '').toString(),
      status: (json['status'] ?? 'NOT_STARTED').toString(),
      successIndicators: (json['successIndicators'] ?? '').toString(),
    );
  }
}

class IdpMilestone {
  const IdpMilestone({
    required this.id,
    required this.planId,
    required this.title,
    required this.dueDate,
    required this.isCompleted,
  });

  final String id;
  final String planId;
  final String title;
  final String dueDate;
  final bool isCompleted;

  factory IdpMilestone.fromJson(Map<String, dynamic> json) {
    return IdpMilestone(
      id: (json['id'] ?? '').toString(),
      planId: (json['planId'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      dueDate: (json['dueDate'] ?? '').toString(),
      isCompleted: json['isCompleted'] == true || json['isCompleted'] == 1,
    );
  }
}

class IdpMentorFeedback {
  const IdpMentorFeedback({
    required this.id,
    required this.mentorName,
    required this.feedbackText,
    this.rating,
    required this.createdAt,
  });

  final String id;
  final String mentorName;
  final String feedbackText;
  final int? rating;
  final String createdAt;

  factory IdpMentorFeedback.fromJson(Map<String, dynamic> json) {
    return IdpMentorFeedback(
      id: (json['id'] ?? '').toString(),
      mentorName: (json['mentorName'] ?? '').toString(),
      feedbackText: (json['feedbackText'] ?? '').toString(),
      rating: (json['rating'] as num?)?.toInt(),
      createdAt: (json['createdAt'] ?? '').toString(),
    );
  }
}

class DevelopmentPlanDetail {
  const DevelopmentPlanDetail({
    required this.id,
    required this.title,
    required this.targetCareerId,
    required this.targetCareerTitle,
    required this.rationale,
    required this.status,
    required this.progressPercentage,
    required this.targetEndDate,
    required this.goals,
    required this.activities,
    required this.milestones,
    required this.mentorFeedback,
  });

  final String id;
  final String title;
  final String targetCareerId;
  final String targetCareerTitle;
  final String rationale;
  final String status;
  final int progressPercentage;
  final String targetEndDate;
  final List<IdpGoal> goals;
  final List<IdpActivity> activities;
  final List<IdpMilestone> milestones;
  final List<IdpMentorFeedback> mentorFeedback;

  factory DevelopmentPlanDetail.fromJson(Map<String, dynamic> json) {
    final goalsRaw = (json['goals'] as List<dynamic>?) ?? const [];
    final actsRaw = (json['activities'] as List<dynamic>?) ?? const [];
    final milesRaw = (json['milestones'] as List<dynamic>?) ?? const [];
    final fbRaw = (json['mentorFeedback'] as List<dynamic>?) ?? const [];

    return DevelopmentPlanDetail(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      targetCareerId: (json['targetCareerId'] ?? json['target_career_id'] ?? '').toString(),
      targetCareerTitle: (json['targetCareerTitle'] ?? json['target_career_title'] ?? '').toString(),
      rationale: (json['rationale'] ?? '').toString(),
      status: (json['status'] ?? 'ACTIVE').toString(),
      progressPercentage: (json['progressPercentage'] ?? json['progress_percentage'] as num?)?.toInt() ?? 0,
      targetEndDate: (json['targetEndDate'] ?? json['target_end_date'] ?? '').toString(),
      goals: goalsRaw.whereType<Map<String, dynamic>>().map(IdpGoal.fromJson).toList(),
      activities: actsRaw.whereType<Map<String, dynamic>>().map(IdpActivity.fromJson).toList(),
      milestones: milesRaw.whereType<Map<String, dynamic>>().map(IdpMilestone.fromJson).toList(),
      mentorFeedback: fbRaw.whereType<Map<String, dynamic>>().map(IdpMentorFeedback.fromJson).toList(),
    );
  }
}

class LearningResourceItem {
  const LearningResourceItem({
    required this.id,
    required this.competencyId,
    required this.competencyName,
    required this.title,
    required this.resourceType,
    required this.provider,
    required this.url,
    required this.estimatedHours,
    required this.difficultyLevel,
  });

  final String id;
  final String competencyId;
  final String competencyName;
  final String title;
  final String resourceType;
  final String provider;
  final String url;
  final int estimatedHours;
  final String difficultyLevel;

  factory LearningResourceItem.fromJson(Map<String, dynamic> json) {
    return LearningResourceItem(
      id: (json['id'] ?? '').toString(),
      competencyId: (json['competencyId'] ?? '').toString(),
      competencyName: (json['competencyName'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      resourceType: (json['resourceType'] ?? 'COURSE').toString(),
      provider: (json['provider'] ?? '').toString(),
      url: (json['url'] ?? '').toString(),
      estimatedHours: (json['estimatedHours'] as num?)?.toInt() ?? 0,
      difficultyLevel: (json['difficultyLevel'] ?? 'BASIC').toString(),
    );
  }
}
