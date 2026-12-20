class EvidenceItemDetail {
  const EvidenceItemDetail({
    required this.id,
    required this.title,
    required this.fileUrl,
    required this.fileType,
    required this.fileSize,
    required this.evidenceCategory,
    required this.validationStatus,
    this.reviewFeedback,
    this.competencyName,
    required this.createdAt,
  });

  final String id;
  final String title;
  final String fileUrl;
  final String fileType;
  final int fileSize;
  final String evidenceCategory;
  final String validationStatus;
  final String? reviewFeedback;
  final String? competencyName;
  final String createdAt;

  bool get isValidated => validationStatus == 'VALIDATED';

  factory EvidenceItemDetail.fromJson(Map<String, dynamic> json) {
    return EvidenceItemDetail(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      fileUrl: (json['fileUrl'] ?? '').toString(),
      fileType: (json['fileType'] ?? '').toString(),
      fileSize: (json['fileSize'] as num?)?.toInt() ?? 0,
      evidenceCategory: (json['evidenceCategory'] ?? 'PROJECT_ARTIFACT').toString(),
      validationStatus: (json['validationStatus'] ?? 'PENDING').toString(),
      reviewFeedback: json['reviewFeedback']?.toString(),
      competencyName: json['competencyName']?.toString(),
      createdAt: (json['createdAt'] ?? '').toString(),
    );
  }
}

class PortfolioItemDetail {
  const PortfolioItemDetail({
    required this.id,
    required this.title,
    required this.description,
    required this.category,
    this.role,
    this.projectUrl,
    this.startDate,
    this.endDate,
    required this.toolsUsed,
    required this.isPublic,
    required this.evidence,
  });

  final String id;
  final String title;
  final String description;
  final String category;
  final String? role;
  final String? projectUrl;
  final String? startDate;
  final String? endDate;
  final List<String> toolsUsed;
  final bool isPublic;
  final List<EvidenceItemDetail> evidence;

  factory PortfolioItemDetail.fromJson(Map<String, dynamic> json) {
    final toolsRaw = (json['toolsUsed'] as List<dynamic>?) ?? const [];
    final evRaw = (json['evidence'] as List<dynamic>?) ?? const [];

    return PortfolioItemDetail(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      description: (json['description'] ?? '').toString(),
      category: (json['category'] ?? 'PROJECT').toString(),
      role: json['role']?.toString(),
      projectUrl: json['projectUrl']?.toString(),
      startDate: json['startDate']?.toString(),
      endDate: json['endDate']?.toString(),
      toolsUsed: toolsRaw.map((e) => e.toString()).toList(),
      isPublic: json['isPublic'] != false,
      evidence: evRaw
          .whereType<Map<String, dynamic>>()
          .map(EvidenceItemDetail.fromJson)
          .toList(),
    );
  }
}

class UserPortfolioData {
  const UserPortfolioData({
    required this.portfolioId,
    required this.ownerName,
    required this.ownerEducationLevel,
    this.ownerTargetCareerTitle,
    required this.title,
    required this.summary,
    required this.isPublic,
    required this.items,
  });

  final String portfolioId;
  final String ownerName;
  final String ownerEducationLevel;
  final String? ownerTargetCareerTitle;
  final String title;
  final String summary;
  final bool isPublic;
  final List<PortfolioItemDetail> items;

  factory UserPortfolioData.fromJson(Map<String, dynamic> json) {
    final itemsRaw = (json['items'] as List<dynamic>?) ?? const [];
    return UserPortfolioData(
      portfolioId: (json['portfolioId'] ?? '').toString(),
      ownerName: (json['ownerName'] ?? '').toString(),
      ownerEducationLevel: (json['ownerEducationLevel'] ?? '').toString(),
      ownerTargetCareerTitle: json['ownerTargetCareerTitle']?.toString(),
      title: (json['title'] ?? '').toString(),
      summary: (json['summary'] ?? '').toString(),
      isPublic: json['isPublic'] == true,
      items: itemsRaw
          .whereType<Map<String, dynamic>>()
          .map(PortfolioItemDetail.fromJson)
          .toList(),
    );
  }
}

class PassportCompetency {
  const PassportCompetency({
    required this.id,
    required this.name,
    required this.code,
    required this.category,
    this.evidenceTitle,
    this.mentorName,
  });

  final String id;
  final String name;
  final String code;
  final String category;
  final String? evidenceTitle;
  final String? mentorName;

  factory PassportCompetency.fromJson(Map<String, dynamic> json) {
    return PassportCompetency(
      id: (json['id'] ?? '').toString(),
      name: (json['name'] ?? '').toString(),
      code: (json['code'] ?? '').toString(),
      category: (json['category'] ?? '').toString(),
      evidenceTitle: json['evidenceTitle']?.toString(),
      mentorName: json['mentorName']?.toString(),
    );
  }
}

class SkillPassportSummary {
  const SkillPassportSummary({
    required this.claimed,
    required this.evidenceBacked,
    required this.mentorValidated,
  });

  final List<PassportCompetency> claimed;
  final List<PassportCompetency> evidenceBacked;
  final List<PassportCompetency> mentorValidated;

  factory SkillPassportSummary.fromJson(Map<String, dynamic> json) {
    List<PassportCompetency> parseList(String key) {
      final raw = (json[key] as List<dynamic>?) ?? const [];
      return raw
          .whereType<Map<String, dynamic>>()
          .map(PassportCompetency.fromJson)
          .toList();
    }

    return SkillPassportSummary(
      claimed: parseList('claimedCompetencies'),
      evidenceBacked: parseList('evidenceBackedCompetencies'),
      mentorValidated: parseList('mentorValidatedCompetencies'),
    );
  }
}
