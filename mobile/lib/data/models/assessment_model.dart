class AssessmentItem {
  const AssessmentItem({
    required this.id,
    required this.title,
    required this.slug,
    required this.description,
    required this.assessmentType,
    required this.instruction,
    required this.minEducationLevel,
    required this.questionCount,
  });

  final String id;
  final String title;
  final String slug;
  final String description;
  final String assessmentType;
  final String instruction;
  final String minEducationLevel;
  final int questionCount;

  factory AssessmentItem.fromJson(Map<String, dynamic> json) {
    return AssessmentItem(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      slug: (json['slug'] ?? '').toString(),
      description: (json['description'] ?? '').toString(),
      assessmentType: (json['assessmentType'] ?? 'INTEREST_RIASEC').toString(),
      instruction: (json['instruction'] ?? '').toString(),
      minEducationLevel: (json['minEducationLevel'] ?? 'SMP').toString(),
      questionCount: (json['questionCount'] as num?)?.toInt() ?? 0,
    );
  }
}

class QuestionOption {
  const QuestionOption({
    required this.label,
    required this.value,
    required this.score,
  });

  final String label;
  final String value;
  final int score;

  factory QuestionOption.fromJson(Map<String, dynamic> json) {
    return QuestionOption(
      label: (json['label'] ?? '').toString(),
      value: (json['value'] ?? '').toString(),
      score: (json['score'] as num?)?.toInt() ?? 0,
    );
  }
}

class AssessmentQuestion {
  const AssessmentQuestion({
    required this.id,
    required this.questionText,
    required this.questionType,
    required this.dimension,
    required this.orderNum,
    required this.options,
  });

  final String id;
  final String questionText;
  final String questionType;
  final String dimension;
  final int orderNum;
  final List<QuestionOption> options;

  factory AssessmentQuestion.fromJson(Map<String, dynamic> json) {
    final opts = (json['options'] as List<dynamic>?) ?? const [];
    return AssessmentQuestion(
      id: (json['id'] ?? '').toString(),
      questionText: (json['questionText'] ?? '').toString(),
      questionType: (json['questionType'] ?? 'LIKERT').toString(),
      dimension: (json['dimension'] ?? '').toString(),
      orderNum: (json['orderNum'] as num?)?.toInt() ?? 0,
      options: opts
          .whereType<Map<String, dynamic>>()
          .map(QuestionOption.fromJson)
          .toList(),
    );
  }
}

class AssessmentDetailBundle {
  const AssessmentDetailBundle({
    required this.assessment,
    required this.questions,
    this.draftAttemptId,
    required this.draftAnswers,
  });

  final AssessmentItem assessment;
  final List<AssessmentQuestion> questions;
  final String? draftAttemptId;
  final Map<String, String> draftAnswers;

  factory AssessmentDetailBundle.fromJson(Map<String, dynamic> json) {
    final qRaw = (json['questions'] as List<dynamic>?) ?? const [];
    final draft = json['draft'] as Map<String, dynamic>?;
    final ansMap = <String, String>{};

    if (draft != null && draft['answers'] is List) {
      for (final item in (draft['answers'] as List)) {
        if (item is Map<String, dynamic>) {
          final qId = item['questionId']?.toString();
          final val = item['selectedValue']?.toString();
          if (qId != null && val != null) {
            ansMap[qId] = val;
          }
        }
      }
    }

    return AssessmentDetailBundle(
      assessment: AssessmentItem.fromJson(
        (json['assessment'] as Map<String, dynamic>?) ?? const {},
      ),
      questions: qRaw
          .whereType<Map<String, dynamic>>()
          .map(AssessmentQuestion.fromJson)
          .toList(),
      draftAttemptId: draft?['attemptId']?.toString(),
      draftAnswers: ansMap,
    );
  }
}

class AssessmentHistoryItem {
  const AssessmentHistoryItem({
    required this.id,
    required this.attemptId,
    required this.assessmentId,
    required this.assessmentSlug,
    required this.assessmentTitle,
    required this.assessmentType,
    required this.summary,
    required this.primaryDimension,
    this.secondaryDimension,
    required this.completedAt,
  });

  final String id;
  final String attemptId;
  final String assessmentId;
  final String assessmentSlug;
  final String assessmentTitle;
  final String assessmentType;
  final String summary;
  final String primaryDimension;
  final String? secondaryDimension;
  final String completedAt;

  factory AssessmentHistoryItem.fromJson(Map<String, dynamic> json) {
    return AssessmentHistoryItem(
      id: (json['id'] ?? '').toString(),
      attemptId: (json['attemptId'] ?? '').toString(),
      assessmentId: (json['assessmentId'] ?? '').toString(),
      assessmentSlug: (json['assessmentSlug'] ?? '').toString(),
      assessmentTitle: (json['assessmentTitle'] ?? '').toString(),
      assessmentType: (json['assessmentType'] ?? '').toString(),
      summary: (json['summary'] ?? '').toString(),
      primaryDimension: (json['primaryDimension'] ?? '').toString(),
      secondaryDimension: json['secondaryDimension']?.toString(),
      completedAt: (json['completedAt'] ?? '').toString(),
    );
  }
}

class AssessmentResultDetail {
  const AssessmentResultDetail({
    required this.id,
    required this.attemptId,
    required this.assessmentTitle,
    required this.assessmentType,
    required this.summary,
    required this.primaryDimension,
    this.secondaryDimension,
    required this.dimensions,
    required this.dimensionMaxScores,
    required this.interpretation,
    required this.nextSteps,
    required this.createdAt,
  });

  final String id;
  final String attemptId;
  final String assessmentTitle;
  final String assessmentType;
  final String summary;
  final String primaryDimension;
  final String? secondaryDimension;
  final Map<String, double> dimensions;
  final Map<String, double> dimensionMaxScores;
  final String interpretation;
  final String nextSteps;
  final String createdAt;

  factory AssessmentResultDetail.fromJson(Map<String, dynamic> json) {
    final rawDims = (json['dimensions'] as Map<String, dynamic>?) ?? {};
    final rawMax = (json['dimensionMaxScores'] as Map<String, dynamic>?) ?? {};
    return AssessmentResultDetail(
      id: (json['id'] ?? '').toString(),
      attemptId: (json['attemptId'] ?? '').toString(),
      assessmentTitle: (json['assessmentTitle'] ?? '').toString(),
      assessmentType: (json['assessmentType'] ?? '').toString(),
      summary: (json['summary'] ?? '').toString(),
      primaryDimension: (json['primaryDimension'] ?? '').toString(),
      secondaryDimension: json['secondaryDimension']?.toString(),
      dimensions: rawDims.map((k, v) => MapEntry(k, (v as num).toDouble())),
      dimensionMaxScores: rawMax.map((k, v) => MapEntry(k, (v as num).toDouble())),
      interpretation: (json['interpretation'] ?? '').toString(),
      nextSteps: (json['nextSteps'] ?? '').toString(),
      createdAt: (json['createdAt'] ?? '').toString(),
    );
  }
}
