import 'dart:convert';

import 'package:careerpath_mobile/core/l10n/app_strings.dart';
import 'package:careerpath_mobile/core/network/api_client.dart';
import 'package:careerpath_mobile/core/storage/session_storage.dart';
import 'package:careerpath_mobile/data/models/assessment_model.dart';
import 'package:careerpath_mobile/data/models/career_model.dart';
import 'package:careerpath_mobile/data/models/dashboard_model.dart';
import 'package:careerpath_mobile/data/models/mentor_model.dart';
import 'package:careerpath_mobile/data/models/opportunity_model.dart';
import 'package:careerpath_mobile/data/models/user_model.dart';
import 'package:careerpath_mobile/data/repositories/auth_repository.dart';
import 'package:careerpath_mobile/data/repositories/career_workspace_repository.dart';
import 'package:careerpath_mobile/data/repositories/modules_repository.dart';
import 'package:careerpath_mobile/main.dart';
import 'package:careerpath_mobile/routing/app_router.dart';
import 'package:careerpath_mobile/ui/features/ai_mentor/ai_mentor_screen.dart';
import 'package:careerpath_mobile/ui/features/ai_mentor/chat_markdown_text.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:material_ui/material_ui.dart';

class InMemorySessionStorage implements SessionStorage {
  String? _token;

  @override
  Future<String?> readToken() async => _token;

  @override
  Future<void> writeToken(String token) async => _token = token;

  @override
  Future<void> clearToken() async => _token = null;
}

void main() {
  group('DTO Serialization', () {
    test('parses StudentDashboardData and MaturityBreakdown cleanly', () {
      final dashboard = StudentDashboardData.fromJson({
        'userId': 'u-1',
        'studentName': 'Bagas Mahendra',
        'educationLevel': 'MAHASISWA',
        'careerStage': 'DEVELOP',
        'careerMaturity': 'READY',
        'careerMaturityScore': 88,
        'maturityBreakdown': {
          'assessmentPoints': 20,
          'targetCareerPoints': 20,
          'idpPoints': 28,
          'evidencePoints': 20,
          'totalScore': 88,
        },
        'profileCompletion': 95,
        'onboardingCompleted': true,
        'assessmentCompleted': true,
        'assessmentCount': 2,
        'skillGapCount': 1,
        'portfolioItemsCount': 3,
        'evidenceFilesCount': 2,
        'validatedEvidenceCount': 1,
        'pendingTasksCount': 0,
      });

      expect(dashboard.studentName, 'Bagas Mahendra');
      expect(dashboard.maturityLevelCode, 'L4');
      expect(dashboard.maturityBreakdown.assessmentPoints, 20);
      expect(dashboard.careerMaturityScore, 88);
    });

    test('parses AssessmentDetailBundle, CareerRecommendationItem, and OpportunityItem', () {
      final assess = AssessmentDetailBundle.fromJson({
        'assessment': {
          'id': 'a-1',
          'title': 'Holland RIASEC',
          'slug': 'holland-riasec',
          'description': 'Minat karier',
          'assessmentType': 'INTEREST_RIASEC',
          'instruction': 'Jawab 1-5',
          'minEducationLevel': 'SMP',
          'questionCount': 1,
        },
        'questions': [
          {
            'id': 'q-1',
            'questionText': 'Merakit sistem komputer?',
            'questionType': 'LIKERT',
            'dimension': 'R',
            'orderNum': 1,
            'options': [
              {'label': 'Sangat Tertarik', 'value': '5', 'score': 5},
            ],
          },
        ],
        'draft': {
          'attemptId': 'att-99',
          'answers': [
            {'questionId': 'q-1', 'selectedValue': '5'},
          ],
        },
      });
      expect(assess.draftAttemptId, 'att-99');
      expect(assess.draftAnswers['q-1'], '5');

      final career = CareerRecommendationItem.fromJson({
        'id': 'occ-1',
        'occupationId': 'occ-1',
        'title': 'Data Engineer',
        'slug': 'data-engineer',
        'category': 'Teknologi',
        'hollandCode': 'IRC',
        'educationPaths': 'S1 Informatika',
        'outlook': 'Tinggi',
        'description': 'Membangun pipeline data.',
        'matchScore': 91,
        'isSaved': true,
        'isTarget': true,
        'factors': {
          'matched_skills': ['SQL', 'Python'],
          'gap_skills': ['Airflow'],
          'recommendation_explanation': 'Kecocokan RIASEC tinggi.',
        },
      });
      expect(career.matchScore, 91);
      expect(career.isTarget, isTrue);

      final opp = OpportunityItem.fromJson({
        'id': 'opp-1',
        'title': 'Beasiswa Data Nusantara',
        'type': 'SCHOLARSHIP',
        'organization': 'Kemendikbud',
        'location': 'Jakarta',
        'workType': 'HYBRID',
        'educationLevel': 'MAHASISWA',
        'description': 'Program beasiswa.',
        'url': 'https://example.com',
        'isSaved': false,
        'proveMatchScore': 84,
      });
      expect(opp.proveMatchScore, 84);
      expect(opp.copyWith(isSaved: true).isSaved, isTrue);
    });
  });

  group('E2E Auth & Navigation Lifecycle', () {
    testWidgets('Splash -> Welcome -> Login -> Dashboard -> Logout -> Welcome', (tester) async {
      final storage = InMemorySessionStorage();
      final recordedCalls = <String>[];
      String? capturedAuthHeaderOnLogout;

      final mockClient = MockClient((request) async {
        recordedCalls.add('${request.method} ${request.url.path}');
        final path = request.url.path;

        if (path == '/api/auth/login' && request.method == 'POST') {
          expect(request.headers['X-Client-Platform'], 'mobile');
          return http.Response(
            jsonEncode({
              'success': true,
              'token': 'jwt.mobile.session.123',
              'user': const UserSession(
                id: 'usr-1',
                email: 'bagas@kampus.ac.id',
                fullName: 'Bagas Mahendra',
                role: 'STUDENT',
                educationLevel: 'MAHASISWA',
                onboardingCompleted: true,
              ).toJson(),
            }),
            200,
          );
        }

        if (path == '/api/analytics/dashboard') {
          return http.Response(
            jsonEncode({
              'success': true,
              'dashboard': {
                'userId': 'usr-1',
                'studentName': 'Bagas Mahendra',
                'educationLevel': 'MAHASISWA',
                'careerStage': 'DEVELOP',
                'careerMaturity': 'DEVELOP',
                'careerMaturityScore': 76,
                'maturityBreakdown': {
                  'assessmentPoints': 20,
                  'targetCareerPoints': 20,
                  'idpPoints': 26,
                  'evidencePoints': 10,
                  'totalScore': 76,
                },
                'profileCompletion': 90,
                'onboardingCompleted': true,
                'targetCareerTitle': 'Data Engineer',
                'hollandSummary': 'IRC',
                'assessmentCompleted': true,
                'assessmentCount': 1,
                'skillGapCount': 2,
                'portfolioItemsCount': 1,
                'evidenceFilesCount': 1,
                'validatedEvidenceCount': 0,
                'pendingTasksCount': 0,
              },
            }),
            200,
          );
        }

        if (path == '/api/auth/profile') {
          return http.Response(
            jsonEncode({
              'success': true,
              'profile': {
                'id': 'usr-1',
                'email': 'bagas@kampus.ac.id',
                'fullName': 'Bagas Mahendra',
                'role': 'STUDENT',
                'educationLevel': 'MAHASISWA',
                'careerStage': 'DEVELOP',
                'careerMaturity': 'DEVELOP',
                'careerMaturityScore': 76,
                'schoolName': 'ITS',
                'onboardingCompleted': true,
              },
            }),
            200,
          );
        }

        if (path == '/api/auth/settings') {
          return http.Response(jsonEncode({'success': true, 'settings': {}}), 200);
        }

        if (path == '/api/auth/logout' && request.method == 'POST') {
          capturedAuthHeaderOnLogout = request.headers['authorization'];
          return http.Response(jsonEncode({'success': true}), 200);
        }

        return http.Response(jsonEncode({'success': true}), 200);
      });

      late final AuthRepository authRepo;
      final api = ApiClient(
        httpClient: mockClient,
        tokenProvider: () => storage.readToken(),
        onUnauthorized: () {},
      );
      authRepo = AuthRepository(storage: storage, apiClient: api);
      final deps = AppDependencies(
        authRepo: authRepo,
        workspaceRepo: CareerWorkspaceRepository(apiClient: api),
        modulesRepo: ModulesRepository(apiClient: api),
        locale: LocaleController(),
      );

      await tester.pumpWidget(CareerPathMobileApp(deps: deps));
      await tester.pumpAndSettle();

      // 1. Unauthenticated splash redirects cleanly to /welcome
      expect(find.text('Masuk'), findsOneWidget);
      expect(find.text('Daftar Gratis'), findsOneWidget);

      // 2. Navigate to /login
      await tester.tap(find.text('Masuk'));
      await tester.pumpAndSettle();
      expect(find.text('Masuk Sekarang'), findsOneWidget);

      // 3. Submit credentials and assert redirect to Dashboard (/home)
      await tester.enterText(find.byType(TextFormField).at(0), 'bagas@kampus.ac.id');
      await tester.enterText(find.byType(TextFormField).at(1), 'Password123');
      await tester.ensureVisible(find.text('Masuk Sekarang'));
      await tester.tap(find.text('Masuk Sekarang'));
      await tester.pumpAndSettle();

      expect(await storage.readToken(), 'jwt.mobile.session.123');
      expect(find.text('Halo, Bagas Mahendra'), findsOneWidget);
      expect(find.text('Data Engineer'), findsOneWidget);

      // 4. Switch to Akun tab and execute full Logout flow
      await tester.tap(find.text('Akun'));
      await tester.pumpAndSettle();
      expect(find.text('Keluar dari Akun'), findsOneWidget);

      await tester.scrollUntilVisible(find.text('Keluar dari Akun'), 200);
      await tester.ensureVisible(find.text('Keluar dari Akun'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Keluar dari Akun'));
      await tester.pumpAndSettle();

      await tester.tap(find.text('Ya, Keluar'));
      await tester.pumpAndSettle();

      expect(capturedAuthHeaderOnLogout, 'Bearer jwt.mobile.session.123');
      expect(await storage.readToken(), isNull);
      expect(find.text('Masuk'), findsOneWidget);
      expect(recordedCalls, contains('POST /api/auth/login'));
      expect(recordedCalls, contains('POST /api/auth/logout'));
    });

    testWidgets('Resumes persisted onboarding when authenticated user has not completed it', (tester) async {
      final storage = InMemorySessionStorage();
      await storage.writeToken('jwt.pending.onboarding');

      final mockClient = MockClient((request) async {
        if (request.url.path == '/api/auth/me') {
          return http.Response(
            jsonEncode({
              'authenticated': true,
              'user': {
                'id': 'usr-2',
                'email': 'sinta@sma.sch.id',
                'fullName': 'Sinta Dewi',
                'role': 'STUDENT',
                'onboardingCompleted': false,
              },
            }),
            200,
          );
        }
        if (request.url.path == '/api/auth/onboarding') {
          return http.Response(
            jsonEncode({
              'success': true,
              'profile': {
                'id': 'usr-2',
                'email': 'sinta@sma.sch.id',
                'fullName': 'Sinta Dewi',
                'educationLevel': 'SMA',
                'onboardingStep': 2,
                'onboardingCompleted': false,
              },
            }),
            200,
          );
        }
        return http.Response(jsonEncode({'success': true}), 200);
      });

      final api = ApiClient(
        httpClient: mockClient,
        tokenProvider: () => storage.readToken(),
      );
      final authRepo = AuthRepository(storage: storage, apiClient: api);
      final deps = AppDependencies(
        authRepo: authRepo,
        workspaceRepo: CareerWorkspaceRepository(apiClient: api),
        modulesRepo: ModulesRepository(apiClient: api),
        locale: LocaleController(),
      );

      await tester.pumpWidget(CareerPathMobileApp(deps: deps));
      await tester.pumpAndSettle();

      expect(find.text('2. Profil Pendidikan'), findsOneWidget);
      expect(find.text('Kori · Navigator'), findsOneWidget);
      expect(find.text('Tahap karier terklasifikasi: PLAN'), findsOneWidget);
    });

    testWidgets('Chat with Kori parses backend senderRole/contextTopic and sends chat reply', (tester) async {
      final userMsg = AiChatMessage.fromJson({
        'id': 'm1',
        'senderRole': 'USER',
        'content': 'Halo Kori',
        'createdAt': '2026-12-21T09:00:00Z',
      });
      final conv = AiConversationSummary.fromJson({
        'id': 'c1',
        'title': 'Topik Skill Gap',
        'contextTopic': 'SKILL_GAP',
        'updatedAt': '2026-12-21T09:00:00Z',
      });
      expect(userMsg.isUser, true);
      expect(conv.mode, 'SKILL_GAP');

      final storage = InMemorySessionStorage();
      await storage.writeToken('jwt.chat.1');
      final mockClient = MockClient((request) async {
        if (request.url.path == '/api/ai/conversations') {
          return http.Response(jsonEncode({'success': true, 'conversations': []}), 200);
        }
        if (request.url.path == '/api/ai/chat' && request.method == 'POST') {
          final body = jsonDecode(request.body) as Map<String, dynamic>;
          return http.Response(
            jsonEncode({
              'success': true,
              'conversationId': 'conv-live-1',
              'response': 'Hai! Aku Kori, menerima mode ${body['mode']}.',
              'model': 'gemini-2.5-flash',
            }),
            200,
          );
        }
        return http.Response(jsonEncode({'success': true}), 200);
      });

      final api = ApiClient(httpClient: mockClient, tokenProvider: () => storage.readToken());
      final repo = ModulesRepository(apiClient: api);
      final locale = LocaleController();

      await tester.pumpWidget(
        MaterialApp(
          home: AiMentorScreen(
            repo: repo,
            locale: locale,
            initialMode: 'SKILL_GAP',
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('Chat with Kori'), findsOneWidget);
      await tester.enterText(find.byType(TextField), 'Skill apa yang harus saya kejar?');
      await tester.tap(find.byIcon(Icons.send_rounded));
      await tester.pumpAndSettle();

      expect(find.text('Skill apa yang harus saya kejar?'), findsOneWidget);
      expect(find.text('Hai! Aku Kori, menerima mode SKILL_GAP.'), findsOneWidget);

      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: ChatMarkdownText(
              content: 'Halo **Bagas**!\n- Target *Data Engineer*\n1. Cek `PROVE`',
              baseStyle: TextStyle(fontSize: 14, color: Colors.white),
            ),
          ),
        ),
      );
      expect(find.textContaining('Halo Bagas!', findRichText: true), findsOneWidget);
      expect(find.textContaining('**'), findsNothing);
    });
  });
}
