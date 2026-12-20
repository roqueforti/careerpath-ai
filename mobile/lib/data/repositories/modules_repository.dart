import '../../core/config/app_config.dart';
import '../../core/network/api_client.dart';
import '../models/assessment_model.dart';
import '../models/career_model.dart';
import '../models/idp_model.dart';
import '../models/mentor_model.dart';
import '../models/opportunity_model.dart';
import '../models/portfolio_model.dart';

/// Unified domain repository covering ASSESS, MAP, DEVELOP, PROVE, MATCH, AI Mentor, and Human Mentoring.
class ModulesRepository {
  ModulesRepository({required ApiClient apiClient}) : _api = apiClient;

  final ApiClient _api;

  // ---------------------------------------------------------------------------
  // ASSESS
  // ---------------------------------------------------------------------------
  Future<List<AssessmentItem>> fetchAssessments() async {
    final res = await _api.get('/api/assessments');
    final raw = (res['assessments'] as List<dynamic>?) ?? const [];
    return raw.whereType<Map<String, dynamic>>().map(AssessmentItem.fromJson).toList();
  }

  Future<List<AssessmentHistoryItem>> fetchAssessmentHistory() async {
    final res = await _api.get('/api/assessments/history');
    final raw = (res['history'] as List<dynamic>?) ?? const [];
    return raw
        .whereType<Map<String, dynamic>>()
        .map(AssessmentHistoryItem.fromJson)
        .toList();
  }

  Future<AssessmentDetailBundle> fetchAssessmentDetail(String idOrSlug) async {
    final res = await _api.get('/api/assessments/$idOrSlug');
    return AssessmentDetailBundle.fromJson(res);
  }

  Future<String?> saveAssessmentDraft(
    String idOrSlug,
    Map<String, String> answers,
  ) async {
    final list = answers.entries
        .map((e) => {'questionId': e.key, 'selectedValue': e.value})
        .toList();
    final res = await _api.put('/api/assessments/$idOrSlug', body: {'answers': list});
    return res['attemptId']?.toString();
  }

  Future<String> submitAssessment(
    String idOrSlug,
    Map<String, String> answers, {
    String? attemptId,
  }) async {
    final list = answers.entries
        .map((e) => {'questionId': e.key, 'selectedValue': e.value})
        .toList();
    final res = await _api.post(
      '/api/assessments/$idOrSlug',
      body: {
        'answers': list,
        if (attemptId != null && attemptId.isNotEmpty) 'attemptId': attemptId,
      },
    );
    return (res['attemptId'] ?? '').toString();
  }

  Future<AssessmentResultDetail> fetchAssessmentResult(String attemptId) async {
    final res = await _api.get('/api/assessments/results/$attemptId');
    final raw = (res['result'] as Map<String, dynamic>?) ?? const {};
    return AssessmentResultDetail.fromJson(raw);
  }

  // ---------------------------------------------------------------------------
  // MAP
  // ---------------------------------------------------------------------------
  Future<List<CareerRecommendationItem>> fetchCareerRecommendations({bool refresh = false}) async {
    final res = await _api.get(
      '/api/careers/recommendations',
      queryParams: refresh ? const {'refresh': '1'} : null,
    );
    final raw = (res['recommendations'] as List<dynamic>?) ?? const [];
    return raw
        .whereType<Map<String, dynamic>>()
        .map(CareerRecommendationItem.fromJson)
        .toList();
  }

  Future<OccupationDetail> fetchOccupationDetail(String slug) async {
    final res = await _api.get('/api/careers/$slug');
    final raw = (res['occupation'] as Map<String, dynamic>?) ?? const {};
    return OccupationDetail.fromJson(raw);
  }

  Future<void> setPrimaryTargetCareer(String occupationId) async {
    await _api.post('/api/careers/target', body: {'occupationId': occupationId});
  }

  Future<bool> toggleSavedCareer(String occupationId) async {
    final res = await _api.post(
      '/api/careers/saved',
      body: {'occupationId': occupationId, 'action': 'toggle'},
    );
    return res['saved'] == true;
  }

  // ---------------------------------------------------------------------------
  // DEVELOP
  // ---------------------------------------------------------------------------
  Future<({
    DevelopmentPlanDetail? idp,
    OccupationSummary? targetCareer,
    List<LearningResourceItem> learningResources,
    List<CompetencyCatalogItem> competencies,
    Map<String, dynamic>? skillGap,
  })> fetchIdpWorkspace() async {
    final res = await _api.get('/api/idp');
    final idpRaw = res['idp'] as Map<String, dynamic>?;
    final mapContext = (res['mapContext'] as Map<String, dynamic>?) ?? const {};
    final targetRaw = mapContext['targetCareer'] as Map<String, dynamic>?;
    final gapRaw = mapContext['skillGap'] as Map<String, dynamic>?;
    final lrRaw = (res['learningResources'] as List<dynamic>?) ?? const [];
    final compRaw = (res['competenciesCatalog'] as List<dynamic>?) ?? const [];

    return (
      idp: idpRaw != null ? DevelopmentPlanDetail.fromJson(idpRaw) : null,
      targetCareer: targetRaw != null ? OccupationSummary.fromJson(targetRaw) : null,
      learningResources: lrRaw
          .whereType<Map<String, dynamic>>()
          .map(LearningResourceItem.fromJson)
          .toList(),
      competencies: compRaw
          .whereType<Map<String, dynamic>>()
          .map(CompetencyCatalogItem.fromJson)
          .toList(),
      skillGap: gapRaw,
    );
  }

  Future<void> createDevelopmentPlan({
    required String targetCareerId,
    required String title,
    required String rationale,
    required String targetEndDate,
    required List<Map<String, dynamic>> activities,
  }) async {
    await _api.post(
      '/api/idp',
      body: {
        'targetCareerId': targetCareerId,
        'title': title,
        'rationale': rationale,
        'targetEndDate': targetEndDate,
        'status': 'ACTIVE',
        'activities': activities,
      },
    );
  }

  Future<void> addActivityToIdp({
    required String planId,
    required String title,
    required String description,
    required String priority,
    required String targetDate,
    String? competencyId,
  }) async {
    await _api.post(
      '/api/idp/activities',
      body: {
        'planId': planId,
        'title': title,
        'description': description,
        'priority': priority,
        'targetDate': targetDate,
        if (competencyId != null && competencyId.isNotEmpty) 'competencyId': competencyId,
      },
    );
  }

  Future<void> updateActivityStatus(String activityId, String status) async {
    await _api.patch('/api/idp/activities/$activityId', body: {'status': status});
  }

  // ---------------------------------------------------------------------------
  // PROVE
  // ---------------------------------------------------------------------------
  Future<({
    UserPortfolioData portfolio,
    SkillPassportSummary passport,
    List<CompetencyCatalogItem> competencies,
  })> fetchPortfolioAndPassport() async {
    final results = await Future.wait([
      _api.get('/api/portfolio'),
      _api.get('/api/portfolio/skill-passport'),
    ]);

    final pRes = results[0];
    final spRes = results[1];
    final compRaw = (pRes['competenciesCatalog'] as List<dynamic>?) ?? const [];

    return (
      portfolio: UserPortfolioData.fromJson(
        (pRes['portfolio'] as Map<String, dynamic>?) ?? const {},
      ),
      passport: SkillPassportSummary.fromJson(
        (spRes['passport'] as Map<String, dynamic>?) ?? const {},
      ),
      competencies: compRaw
          .whereType<Map<String, dynamic>>()
          .map(CompetencyCatalogItem.fromJson)
          .toList(),
    );
  }

  Future<void> createPortfolioItemWithEvidence({
    required String title,
    required String description,
    required String category,
    String? role,
    String? projectUrl,
    String? competencyId,
    List<int>? fileBytes,
    String? filePath,
    String? fileName,
  }) async {
    await _api.multipartPost(
      '/api/portfolio/items',
      fields: {
        'title': title,
        'description': description,
        'category': category,
        if (role != null && role.isNotEmpty) 'role': role,
        if (projectUrl != null && projectUrl.isNotEmpty) 'projectUrl': projectUrl,
        if (competencyId != null && competencyId.isNotEmpty) 'competencyId': competencyId,
        if (projectUrl != null && projectUrl.isNotEmpty) 'evidenceUrl': projectUrl,
      },
      fileFieldName: (fileBytes != null || (filePath != null && filePath.isNotEmpty)) ? 'file' : null,
      fileBytes: fileBytes,
      filePath: filePath,
      fileName: fileName,
    );
  }

  Future<void> claimCompetency(String competencyId) async {
    await _api.post('/api/portfolio/skill-passport', body: {'competencyId': competencyId});
  }

  // ---------------------------------------------------------------------------
  // MATCH
  // ---------------------------------------------------------------------------
  Future<List<OpportunityItem>> fetchOpportunities({
    String? type,
    String? search,
    bool savedOnly = false,
  }) async {
    final res = await _api.get(
      '/api/opportunities',
      queryParams: {
        if (type != null && type.isNotEmpty && type != 'ALL') 'type': type,
        if (search != null && search.trim().isNotEmpty) 'search': search.trim(),
        if (savedOnly) 'savedOnly': '1',
      },
    );
    final raw = (res['opportunities'] as List<dynamic>?) ?? const [];
    return raw.whereType<Map<String, dynamic>>().map(OpportunityItem.fromJson).toList();
  }

  Future<bool> toggleSavedOpportunity(String opportunityId) async {
    final res = await _api.post(
      '/api/opportunities/save',
      body: {'opportunityId': opportunityId},
    );
    return res['isSaved'] == true || res['saved'] == true;
  }

  // ---------------------------------------------------------------------------
  // AI CAREER MENTOR
  // ---------------------------------------------------------------------------
  Future<List<AiConversationSummary>> fetchAiConversations() async {
    final res = await _api.get('/api/ai/conversations');
    final raw = (res['conversations'] as List<dynamic>?) ?? const [];
    return raw
        .whereType<Map<String, dynamic>>()
        .map(AiConversationSummary.fromJson)
        .toList();
  }

  Future<List<AiChatMessage>> fetchAiMessages(String conversationId) async {
    final res = await _api.get('/api/ai/conversations/$conversationId');
    final raw = (res['messages'] as List<dynamic>?) ?? const [];
    return raw.whereType<Map<String, dynamic>>().map(AiChatMessage.fromJson).toList();
  }

  Future<({String conversationId, String response, String model})> sendAiChat({
    required String message,
    String? conversationId,
    String mode = 'CAREER_GUIDANCE',
    bool includeProfile = true,
    bool includeAssessments = true,
    bool includeIdp = true,
    bool includePortfolio = true,
  }) async {
    final res = await _api.post(
      '/api/ai/chat',
      timeout: AppConfig.aiTimeout,
      body: {
        'message': message,
        'mode': mode,
        if (conversationId != null && conversationId.isNotEmpty) 'conversationId': conversationId,
        'contextPreferences': {
          'includeProfile': includeProfile,
          'includeAssessments': includeAssessments,
          'includeIdp': includeIdp,
          'includePortfolio': includePortfolio,
        },
      },
    );
    return (
      conversationId: (res['conversationId'] ?? '').toString(),
      response: (res['response'] ?? '').toString(),
      model: (res['model'] ?? 'Gemini').toString(),
    );
  }

  // ---------------------------------------------------------------------------
  // HUMAN MENTORING (Student + Mentor RBAC)
  // ---------------------------------------------------------------------------
  Future<({
    List<MentorProfileItem> mentors,
    List<MentoringRequestItem> requests,
  })> fetchStudentMentoring() async {
    final results = await Future.wait([
      _api.get('/api/mentor/discover'),
      _api.get('/api/mentor/requests'),
    ]);
    final mRaw = (results[0]['mentors'] as List<dynamic>?) ?? const [];
    final rRaw = (results[1]['requests'] as List<dynamic>?) ?? const [];

    return (
      mentors: mRaw.whereType<Map<String, dynamic>>().map(MentorProfileItem.fromJson).toList(),
      requests: rRaw.whereType<Map<String, dynamic>>().map(MentoringRequestItem.fromJson).toList(),
    );
  }

  Future<void> sendMentoringRequest({
    required String mentorId,
    required String topic,
    required String message,
  }) async {
    await _api.post(
      '/api/mentor/requests',
      body: {
        'mentorId': mentorId,
        'topic': topic,
        'message': message,
        'preferredMode': 'ASYNC_CHAT',
      },
    );
  }

  Future<({
    List<MenteeSummaryItem> mentees,
    List<MentoringRequestItem> requests,
  })> fetchMentorPortal() async {
    final results = await Future.wait([
      _api.get('/api/mentor/mentees'),
      _api.get('/api/mentor/requests'),
    ]);
    final mRaw = (results[0]['mentees'] as List<dynamic>?) ?? const [];
    final rRaw = (results[1]['requests'] as List<dynamic>?) ?? const [];

    return (
      mentees: mRaw.whereType<Map<String, dynamic>>().map(MenteeSummaryItem.fromJson).toList(),
      requests: rRaw.whereType<Map<String, dynamic>>().map(MentoringRequestItem.fromJson).toList(),
    );
  }

  Future<void> respondMentoringRequest({
    required String requestId,
    required String decision,
    String? responseText,
  }) async {
    await _api.patch(
      '/api/mentor/requests',
      body: {
        'requestId': requestId,
        'decision': decision,
        if (responseText != null && responseText.isNotEmpty) 'responseText': responseText,
      },
    );
  }
}
