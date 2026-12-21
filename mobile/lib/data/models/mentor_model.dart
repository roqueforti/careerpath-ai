class AiConversationSummary {
  const AiConversationSummary({
    required this.id,
    required this.title,
    required this.mode,
    required this.updatedAt,
  });

  final String id;
  final String title;
  final String mode;
  final String updatedAt;

  factory AiConversationSummary.fromJson(Map<String, dynamic> json) {
    return AiConversationSummary(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? 'Konsultasi Karier').toString(),
      mode: (json['mode'] ?? json['contextTopic'] ?? 'CAREER_GUIDANCE')
          .toString(),
      updatedAt: (json['updatedAt'] ?? json['updated_at'] ?? '').toString(),
    );
  }
}

class AiChatMessage {
  const AiChatMessage({
    required this.id,
    required this.sender,
    required this.content,
    required this.createdAt,
  });

  final String id;
  final String sender;
  final String content;
  final String createdAt;

  bool get isUser => sender == 'USER';

  factory AiChatMessage.fromJson(Map<String, dynamic> json) {
    return AiChatMessage(
      id: (json['id'] ?? '').toString(),
      sender:
          (json['sender'] ?? json['senderRole'] ?? json['role'] ?? 'ASSISTANT')
              .toString()
              .toUpperCase(),
      content: (json['content'] ?? json['message'] ?? '').toString(),
      createdAt: (json['createdAt'] ?? json['created_at'] ?? '').toString(),
    );
  }
}

class MentorProfileItem {
  const MentorProfileItem({
    required this.userId,
    required this.fullName,
    required this.email,
    required this.stakeholderType,
    required this.organization,
    required this.expertiseAreas,
    required this.bio,
    this.requestStatus,
  });

  final String userId;
  final String fullName;
  final String email;
  final String stakeholderType;
  final String organization;
  final String expertiseAreas;
  final String bio;
  final String? requestStatus;

  factory MentorProfileItem.fromJson(Map<String, dynamic> json) {
    return MentorProfileItem(
      userId: (json['userId'] ?? json['id'] ?? '').toString(),
      fullName: (json['fullName'] ?? '').toString(),
      email: (json['email'] ?? '').toString(),
      stakeholderType: (json['stakeholderType'] ?? 'MENTOR').toString(),
      organization: (json['organization'] ?? '').toString(),
      expertiseAreas: (json['expertiseAreas'] ?? '').toString(),
      bio: (json['bio'] ?? '').toString(),
      requestStatus: json['requestStatus']?.toString(),
    );
  }
}

class MentoringRequestItem {
  const MentoringRequestItem({
    required this.id,
    required this.mentorId,
    required this.mentorName,
    this.studentName,
    required this.topic,
    required this.message,
    required this.preferredMode,
    required this.status,
    this.responseText,
    required this.createdAt,
  });

  final String id;
  final String mentorId;
  final String mentorName;
  final String? studentName;
  final String topic;
  final String message;
  final String preferredMode;
  final String status;
  final String? responseText;
  final String createdAt;

  factory MentoringRequestItem.fromJson(Map<String, dynamic> json) {
    return MentoringRequestItem(
      id: (json['id'] ?? '').toString(),
      mentorId: (json['mentorId'] ?? '').toString(),
      mentorName: (json['mentorName'] ?? '').toString(),
      studentName: json['studentName']?.toString(),
      topic: (json['topic'] ?? '').toString(),
      message: (json['message'] ?? '').toString(),
      preferredMode: (json['preferredMode'] ?? 'ASYNC_CHAT').toString(),
      status: (json['status'] ?? 'PENDING').toString(),
      responseText: json['responseText']?.toString(),
      createdAt: (json['createdAt'] ?? '').toString(),
    );
  }
}

class MenteeSummaryItem {
  const MenteeSummaryItem({
    required this.menteeId,
    required this.fullName,
    required this.email,
    required this.educationLevel,
    required this.careerMaturity,
    required this.careerMaturityScore,
    this.targetCareerTitle,
    required this.idpProgress,
    required this.pendingEvidenceCount,
  });

  final String menteeId;
  final String fullName;
  final String email;
  final String educationLevel;
  final String careerMaturity;
  final int careerMaturityScore;
  final String? targetCareerTitle;
  final int idpProgress;
  final int pendingEvidenceCount;

  factory MenteeSummaryItem.fromJson(Map<String, dynamic> json) {
    return MenteeSummaryItem(
      menteeId: (json['menteeId'] ?? json['id'] ?? '').toString(),
      fullName: (json['fullName'] ?? '').toString(),
      email: (json['email'] ?? '').toString(),
      educationLevel: (json['educationLevel'] ?? 'MAHASISWA').toString(),
      careerMaturity: (json['careerMaturity'] ?? 'EXPLORE').toString(),
      careerMaturityScore: (json['careerMaturityScore'] as num?)?.toInt() ?? 0,
      targetCareerTitle: json['targetCareerTitle']?.toString(),
      idpProgress: (json['idpProgress'] as num?)?.toInt() ?? 0,
      pendingEvidenceCount:
          (json['pendingEvidenceCount'] as num?)?.toInt() ?? 0,
    );
  }
}
