class OpportunityItem {
  const OpportunityItem({
    required this.id,
    required this.title,
    required this.type,
    required this.organization,
    required this.location,
    required this.workType,
    required this.educationLevel,
    required this.description,
    required this.requirements,
    this.deadline,
    required this.availabilityStatus,
    required this.url,
    required this.isSaved,
    this.proveMatchScore,
    this.matchStatus,
    this.compatibilityExplanation,
    required this.matchedCompetencies,
    required this.missingCompetencies,
  });

  final String id;
  final String title;
  final String type;
  final String organization;
  final String location;
  final String workType;
  final String educationLevel;
  final String description;
  final List<String> requirements;
  final String? deadline;
  final String availabilityStatus;
  final String url;
  final bool isSaved;
  final int? proveMatchScore;
  final String? matchStatus;
  final String? compatibilityExplanation;
  final List<String> matchedCompetencies;
  final List<String> missingCompetencies;

  OpportunityItem copyWith({bool? isSaved}) {
    return OpportunityItem(
      id: id,
      title: title,
      type: type,
      organization: organization,
      location: location,
      workType: workType,
      educationLevel: educationLevel,
      description: description,
      requirements: requirements,
      deadline: deadline,
      availabilityStatus: availabilityStatus,
      url: url,
      isSaved: isSaved ?? this.isSaved,
      proveMatchScore: proveMatchScore,
      matchStatus: matchStatus,
      compatibilityExplanation: compatibilityExplanation,
      matchedCompetencies: matchedCompetencies,
      missingCompetencies: missingCompetencies,
    );
  }

  factory OpportunityItem.fromJson(Map<String, dynamic> json) {
    final reqsRaw = (json['requirements'] as List<dynamic>?) ?? const [];
    final matchedRaw = (json['matchedCompetencies'] as List<dynamic>?) ?? const [];
    final missingRaw = (json['missingCompetencies'] as List<dynamic>?) ?? const [];

    return OpportunityItem(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      type: (json['type'] ?? 'INTERNSHIP').toString(),
      organization: (json['organization'] ?? '').toString(),
      location: (json['location'] ?? '').toString(),
      workType: (json['workType'] ?? 'HYBRID').toString(),
      educationLevel: (json['educationLevel'] ?? '').toString(),
      description: (json['description'] ?? '').toString(),
      requirements: reqsRaw.map((e) => e.toString()).toList(),
      deadline: json['deadline']?.toString(),
      availabilityStatus: (json['availabilityStatus'] ?? 'OPEN').toString(),
      url: (json['url'] ?? '').toString(),
      isSaved: json['isSaved'] == true,
      proveMatchScore: (json['proveMatchScore'] as num?)?.toInt(),
      matchStatus: json['matchStatus']?.toString(),
      compatibilityExplanation: json['compatibilityExplanation']?.toString(),
      matchedCompetencies: matchedRaw.map((e) => e.toString()).toList(),
      missingCompetencies: missingRaw.map((e) => e.toString()).toList(),
    );
  }
}
