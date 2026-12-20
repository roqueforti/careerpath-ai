class OccupationSummary {
  const OccupationSummary({
    required this.id,
    required this.title,
    required this.slug,
    required this.category,
    required this.description,
    required this.hollandCode,
    required this.educationPaths,
    this.salaryRange,
    required this.outlook,
    this.onetCode,
    this.kbjiCode,
    this.growthRate,
    this.industrySector,
  });

  final String id;
  final String title;
  final String slug;
  final String category;
  final String description;
  final String hollandCode;
  final String educationPaths;
  final String? salaryRange;
  final String outlook;
  final String? onetCode;
  final String? kbjiCode;
  final String? growthRate;
  final String? industrySector;

  factory OccupationSummary.fromJson(Map<String, dynamic> json) {
    return OccupationSummary(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      slug: (json['slug'] ?? '').toString(),
      category: (json['category'] ?? '').toString(),
      description: (json['description'] ?? '').toString(),
      hollandCode: (json['hollandCode'] ?? '').toString(),
      educationPaths: (json['educationPaths'] ?? '').toString(),
      salaryRange: json['salaryRange']?.toString(),
      outlook: (json['outlook'] ?? '').toString(),
      onetCode: json['onetCode']?.toString(),
      kbjiCode: json['kbjiCode']?.toString(),
      growthRate: json['growthRate']?.toString(),
      industrySector: json['industrySector']?.toString(),
    );
  }
}

class OccupationCompetencyReq {
  const OccupationCompetencyReq({
    required this.id,
    required this.name,
    required this.code,
    required this.category,
    required this.expectedLevel,
    required this.importance,
  });

  final String id;
  final String name;
  final String code;
  final String category;
  final String expectedLevel;
  final String importance;

  factory OccupationCompetencyReq.fromJson(Map<String, dynamic> json) {
    return OccupationCompetencyReq(
      id: (json['id'] ?? '').toString(),
      name: (json['name'] ?? '').toString(),
      code: (json['code'] ?? '').toString(),
      category: (json['category'] ?? '').toString(),
      expectedLevel: (json['expectedLevel'] ?? 'INTERMEDIATE').toString(),
      importance: (json['importance'] ?? 'CORE').toString(),
    );
  }
}

class OccupationDetail extends OccupationSummary {
  const OccupationDetail({
    required super.id,
    required super.title,
    required super.slug,
    required super.category,
    required super.description,
    required super.hollandCode,
    required super.educationPaths,
    super.salaryRange,
    required super.outlook,
    super.onetCode,
    super.kbjiCode,
    super.growthRate,
    super.industrySector,
    required this.explorationActivities,
    this.kbliCode,
    required this.competencies,
  });

  final String explorationActivities;
  final String? kbliCode;
  final List<OccupationCompetencyReq> competencies;

  factory OccupationDetail.fromJson(Map<String, dynamic> json) {
    final compRaw = (json['competencies'] as List<dynamic>?) ?? const [];
    return OccupationDetail(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      slug: (json['slug'] ?? '').toString(),
      category: (json['category'] ?? '').toString(),
      description: (json['description'] ?? '').toString(),
      hollandCode: (json['hollandCode'] ?? '').toString(),
      educationPaths: (json['educationPaths'] ?? '').toString(),
      salaryRange: json['salaryRange']?.toString(),
      outlook: (json['outlook'] ?? '').toString(),
      onetCode: json['onetCode']?.toString(),
      kbjiCode: json['kbjiCode']?.toString(),
      growthRate: json['growthRate']?.toString(),
      industrySector: json['industrySector']?.toString(),
      explorationActivities: (json['explorationActivities'] ?? '').toString(),
      kbliCode: json['kbliCode']?.toString(),
      competencies: compRaw
          .whereType<Map<String, dynamic>>()
          .map(OccupationCompetencyReq.fromJson)
          .toList(),
    );
  }
}

class ScoreBreakdown {
  const ScoreBreakdown({
    required this.riasecSimilarity,
    required this.skillCoverage,
    required this.academicAlignment,
    required this.experienceAlignment,
  });

  final double riasecSimilarity;
  final double skillCoverage;
  final double academicAlignment;
  final double experienceAlignment;

  factory ScoreBreakdown.fromJson(Map<String, dynamic> json) {
    return ScoreBreakdown(
      riasecSimilarity: (json['riasecSimilarity'] as num?)?.toDouble() ?? 0,
      skillCoverage: (json['skillCoverage'] as num?)?.toDouble() ?? 0,
      academicAlignment: (json['academicAlignment'] as num?)?.toDouble() ?? 0,
      experienceAlignment: (json['experienceAlignment'] as num?)?.toDouble() ?? 0,
    );
  }
}

class CareerRecommendationItem {
  const CareerRecommendationItem({
    required this.id,
    required this.occupationId,
    required this.title,
    required this.slug,
    required this.category,
    required this.hollandCode,
    required this.educationPaths,
    required this.outlook,
    this.salaryRange,
    this.onetCode,
    this.kbjiCode,
    this.growthRate,
    this.industrySector,
    required this.description,
    required this.matchScore,
    required this.isSaved,
    required this.isTarget,
    required this.explanation,
    required this.matchedSkills,
    required this.gapSkills,
    this.breakdown,
  });

  final String id;
  final String occupationId;
  final String title;
  final String slug;
  final String category;
  final String hollandCode;
  final String educationPaths;
  final String outlook;
  final String? salaryRange;
  final String? onetCode;
  final String? kbjiCode;
  final String? growthRate;
  final String? industrySector;
  final String description;
  final int matchScore;
  final bool isSaved;
  final bool isTarget;
  final String explanation;
  final List<String> matchedSkills;
  final List<String> gapSkills;
  final ScoreBreakdown? breakdown;

  factory CareerRecommendationItem.fromJson(Map<String, dynamic> json) {
    final factors = (json['factors'] as Map<String, dynamic>?) ?? const {};
    final matched = (factors['matched_skills'] as List<dynamic>?) ?? const [];
    final gaps = (factors['gap_skills'] as List<dynamic>?) ?? const [];
    final breakdownRaw = factors['breakdown'] as Map<String, dynamic>?;

    return CareerRecommendationItem(
      id: (json['id'] ?? '').toString(),
      occupationId: (json['occupationId'] ?? json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      slug: (json['slug'] ?? '').toString(),
      category: (json['category'] ?? '').toString(),
      hollandCode: (json['hollandCode'] ?? '').toString(),
      educationPaths: (json['educationPaths'] ?? '').toString(),
      outlook: (json['outlook'] ?? '').toString(),
      salaryRange: json['salaryRange']?.toString(),
      onetCode: json['onetCode']?.toString(),
      kbjiCode: json['kbjiCode']?.toString(),
      growthRate: json['growthRate']?.toString(),
      industrySector: json['industrySector']?.toString(),
      description: (json['description'] ?? '').toString(),
      matchScore: (json['matchScore'] as num?)?.toInt() ?? 0,
      isSaved: json['isSaved'] == true,
      isTarget: json['isTarget'] == true,
      explanation: (factors['recommendation_explanation'] ?? factors['interest_fit'] ?? '').toString(),
      matchedSkills: matched.map((e) => e.toString()).toList(),
      gapSkills: gaps.map((e) => e.toString()).toList(),
      breakdown: breakdownRaw != null ? ScoreBreakdown.fromJson(breakdownRaw) : null,
    );
  }
}
