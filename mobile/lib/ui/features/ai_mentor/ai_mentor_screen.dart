import 'package:material_ui/material_ui.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/models/mentor_model.dart';
import '../../../data/repositories/modules_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';
import 'chat_markdown_text.dart';

class AiMentorScreen extends StatefulWidget {
  const AiMentorScreen({
    super.key,
    required this.repo,
    required this.locale,
    this.initialMode,
  });

  final ModulesRepository repo;
  final LocaleController locale;
  final String? initialMode;

  @override
  State<AiMentorScreen> createState() => _AiMentorScreenState();
}

class _AiMentorScreenState extends State<AiMentorScreen> {
  final _inputCtrl = TextEditingController();
  final _scrollCtrl = ScrollController();

  List<AiConversationSummary> _conversations = const [];
  final List<AiChatMessage> _messages = [];
  String? _conversationId;
  late String _mode;

  bool _includeProfile = true;
  bool _includeAssessments = true;
  bool _includeIdp = true;
  bool _includePortfolio = true;

  bool _loading = true;
  bool _sending = false;
  String? _error;

  static const _validModes = {
    'CAREER_GUIDANCE',
    'SKILL_GAP',
    'LEARNING_PLAN',
    'CV_PORTFOLIO_FEEDBACK',
    'INTERVIEW_SIMULATION',
  };

  @override
  void initState() {
    super.initState();
    final incoming = widget.initialMode;
    _mode = (incoming != null && _validModes.contains(incoming))
        ? incoming
        : 'CAREER_GUIDANCE';
    _loadConversations(autoOpenLatest: incoming == null);
  }

  @override
  void didUpdateWidget(covariant AiMentorScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    final incoming = widget.initialMode;
    if (incoming != oldWidget.initialMode &&
        incoming != null &&
        _validModes.contains(incoming)) {
      setState(() {
        _mode = incoming;
        _conversationId = null;
        _messages.clear();
      });
    }
  }

  void _scrollToBottom({bool animate = true}) {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!_scrollCtrl.hasClients) return;
      final target = _scrollCtrl.position.maxScrollExtent;
      if (target <= 0) return;
      if (!animate) {
        _scrollCtrl.jumpTo(target);
        return;
      }
      _scrollCtrl.animateTo(
        target,
        duration: const Duration(milliseconds: 220),
        curve: Curves.easeOut,
      );
    });
  }

  @override
  void dispose() {
    _inputCtrl.dispose();
    _scrollCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadConversations({bool autoOpenLatest = true}) async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final convs = await widget.repo.fetchAiConversations();
      if (mounted) {
        setState(() => _conversations = convs);
        if (autoOpenLatest && convs.isNotEmpty && _conversationId == null) {
          await _selectConversation(convs.first.id, animateScroll: false);
        }
      }
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } catch (_) {
      if (mounted) {
        setState(
          () => _error = widget.locale.t(
            'Gagal memuat riwayat percakapan.',
            'Failed to load chat history.',
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _selectConversation(
    String id, {
    bool animateScroll = true,
  }) async {
    try {
      final msgs = await widget.repo.fetchAiMessages(id);
      if (mounted) {
        setState(() {
          _conversationId = id;
          _messages
            ..clear()
            ..addAll(msgs);
        });
        _scrollToBottom(animate: animateScroll);
      }
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } catch (_) {
      if (mounted) {
        setState(
          () => _error = widget.locale.t(
            'Gagal memuat isi percakapan.',
            'Failed to load messages.',
          ),
        );
      }
    }
  }

  Future<void> _sendMessage() async {
    final text = _inputCtrl.text.trim();
    if (text.isEmpty || _sending) return;

    final wasNewConversation = _conversationId == null;
    setState(() {
      _sending = true;
      _error = null;
      _inputCtrl.clear();
      _messages.add(
        AiChatMessage(
          id: 'local-u-${DateTime.now().millisecondsSinceEpoch}',
          sender: 'USER',
          content: text,
          createdAt: DateTime.now().toIso8601String(),
        ),
      );
    });
    _scrollToBottom();

    try {
      final reply = await widget.repo.sendAiChat(
        message: text,
        conversationId: _conversationId,
        mode: _mode,
        includeProfile: _includeProfile,
        includeAssessments: _includeAssessments,
        includeIdp: _includeIdp,
        includePortfolio: _includePortfolio,
      );
      if (mounted) {
        setState(() {
          _conversationId = reply.conversationId;
          _messages.add(
            AiChatMessage(
              id: 'local-a-${DateTime.now().millisecondsSinceEpoch}',
              sender: 'ASSISTANT',
              content: reply.response,
              createdAt: DateTime.now().toIso8601String(),
            ),
          );
        });
        _scrollToBottom();
        if (wasNewConversation) {
          widget.repo
              .fetchAiConversations()
              .then((convs) {
                if (mounted) setState(() => _conversations = convs);
              })
              .catchError((_) {});
        }
      }
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } catch (_) {
      if (mounted) {
        setState(
          () => _error = widget.locale.t(
            'Kori belum bisa terhubung ke server. Periksa internet lalu coba kirim lagi.',
            'Kori could not reach the server. Check your connection and try again.',
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  void _openContextPrefs() {
    final t = widget.locale.t;
    showModalBottomSheet<void>(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            return Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    t('Izin Konteks AI Mentor', 'AI Context Controls'),
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 8),
                  SwitchListTile(
                    title: Text(
                      t('Profil & Tujuan Karier', 'Profile & Career Goals'),
                    ),
                    value: _includeProfile,
                    onChanged: (v) {
                      setState(() => _includeProfile = v);
                      setModalState(() {});
                    },
                  ),
                  SwitchListTile(
                    title: Text(
                      t('Hasil Asesmen RIASEC', 'RIASEC Assessment Results'),
                    ),
                    value: _includeAssessments,
                    onChanged: (v) {
                      setState(() => _includeAssessments = v);
                      setModalState(() {});
                    },
                  ),
                  SwitchListTile(
                    title: Text(t('Rencana IDP Aktif', 'Active IDP Plan')),
                    value: _includeIdp,
                    onChanged: (v) {
                      setState(() => _includeIdp = v);
                      setModalState(() {});
                    },
                  ),
                  SwitchListTile(
                    title: Text(
                      t(
                        'Portofolio & Skill Passport',
                        'Portfolio & Skill Passport',
                      ),
                    ),
                    value: _includePortfolio,
                    onChanged: (v) {
                      setState(() => _includePortfolio = v);
                      setModalState(() {});
                    },
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    final modes = [
      ('CAREER_GUIDANCE', t('Bimbingan Karier', 'Career Guidance')),
      ('SKILL_GAP', t('Analisis Skill Gap', 'Skill Gap')),
      ('LEARNING_PLAN', t('Rencana Belajar', 'Learning Plan')),
      ('CV_PORTFOLIO_FEEDBACK', t('Ulasan CV & Karya', 'CV Feedback')),
      ('INTERVIEW_SIMULATION', t('Simulasi Wawancara', 'Interview Prep')),
    ];

    return Scaffold(
      appBar: AppBar(
        title: Text(t('Chat with Kori', 'Chat with Kori')),
        actions: [
          Builder(
            builder: (ctx) => IconButton(
              onPressed: () => Scaffold.of(ctx).openDrawer(),
              icon: const Icon(Icons.history_rounded),
              tooltip: t('Riwayat Chat', 'Chat History'),
            ),
          ),
          IconButton(
            onPressed: () {
              setState(() {
                _conversationId = null;
                _messages.clear();
              });
            },
            icon: const Icon(Icons.add_comment_outlined),
            tooltip: t('Percakapan Baru', 'New Chat'),
          ),
          IconButton(
            onPressed: _openContextPrefs,
            icon: const Icon(Icons.tune_rounded),
            tooltip: t('Kontrol Konteks', 'Context Settings'),
          ),
        ],
      ),
      drawer: Drawer(
        child: SafeArea(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Padding(
                padding: const EdgeInsets.all(16),
                child: Text(
                  t('Riwayat Konsultasi', 'Conversations'),
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
              const Divider(),
              Expanded(
                child: ListView.builder(
                  itemCount: _conversations.length,
                  itemBuilder: (context, idx) {
                    final c = _conversations[idx];
                    return ListTile(
                      selected: c.id == _conversationId,
                      title: Text(
                        c.title,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      subtitle: Text(
                        c.mode,
                        style: const TextStyle(fontSize: 11),
                      ),
                      onTap: () {
                        Navigator.pop(context);
                        _selectConversation(c.id);
                      },
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
      body: AtmosphericBackdrop(
        imageAsset: 'assets/images/bg-mobile-ai-mentor.jpg',
        imageOpacity: 0.36,
        motif: KutubMotif.aurora,
        child: Column(
          children: [
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.fromLTRB(16, 10, 16, 8),
              child: Row(
                children: modes
                    .map(
                      (m) => Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: ChoiceChip(
                          label: Text(m.$2),
                          selected: _mode == m.$1,
                          onSelected: (_) => setState(() => _mode = m.$1),
                        ),
                      ),
                    )
                    .toList(),
              ),
            ),
            if (_error != null)
              Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 4,
                ),
                child: ErrorBanner(message: _error!),
              ),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 6),
              child: KoriCompanionStrip(
                badge: 'Kori · Personal Navigator',
                moodStep: _sending ? 7 : 4,
                message: _sending
                    ? t(
                        'Kori sedang menganalisis profil dan menyusun jawaban untukmu…',
                        'Kori is analyzing your profile and crafting guidance…',
                      )
                    : t(
                        'Hai! Aku Kori. Pilih topik di atas lalu tanya apa saja soal skill gap, CV, atau latihan wawancara!',
                        'Hi! I am Kori. Pick a mode above and ask anything about skill gaps, CV, or interviews!',
                      ),
              ),
            ),
            Expanded(
              child: _loading
                  ? KoriLoadingView(
                      moodStep: 4,
                      message: t(
                        'Kori sedang menyiapkan ruang konsultasi…',
                        'Kori is loading your AI chat…',
                      ),
                    )
                  : _messages.isEmpty
                  ? ListView(
                      padding: const EdgeInsets.fromLTRB(16, 12, 16, 16),
                      children: [
                        EmptyStateView(
                          icon: Icons.smart_toy_outlined,
                          title: t(
                            'Konsultasi AI Berbasis Profil Nyata',
                            'Profile-Grounded AI Mentor',
                          ),
                          description: t(
                            'Pilih pertanyaan cepat di bawah atau tulis pertanyaanmu sendiri.',
                            'Pick a quick prompt below or type your own career question.',
                          ),
                        ),
                        const SizedBox(height: 12),
                        for (final prompt in _starterPrompts(t))
                          Padding(
                            padding: const EdgeInsets.only(bottom: 8),
                            child: OutlinedButton.icon(
                              onPressed: _sending
                                  ? null
                                  : () {
                                      _inputCtrl.text = prompt;
                                      _sendMessage();
                                    },
                              style: OutlinedButton.styleFrom(
                                alignment: Alignment.centerLeft,
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 14,
                                  vertical: 12,
                                ),
                                backgroundColor: const Color(0xFF101D36),
                                foregroundColor: Colors.white,
                                side: BorderSide(
                                  color: AppColors.skyAccent.withValues(
                                    alpha: 0.25,
                                  ),
                                ),
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(12),
                                ),
                              ),
                              icon: const Icon(
                                Icons.bolt_rounded,
                                size: 17,
                                color: AppColors.warmAmber,
                              ),
                              label: Text(
                                prompt,
                                style: const TextStyle(fontSize: 12.5),
                              ),
                            ),
                          ),
                      ],
                    )
                  : ListView.builder(
                      controller: _scrollCtrl,
                      keyboardDismissBehavior:
                          ScrollViewKeyboardDismissBehavior.onDrag,
                      padding: const EdgeInsets.all(16),
                      itemCount: _messages.length + (_sending ? 1 : 0),
                      itemBuilder: (context, idx) {
                        if (_sending && idx == _messages.length) {
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 12),
                            child: Row(
                              crossAxisAlignment: CrossAxisAlignment.end,
                              children: [
                                const KoriPenguinMascot(
                                  moodStep: 7,
                                  size: 32,
                                  seedKey: 'KoriTypingBubble',
                                ),
                                const SizedBox(width: 8),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 14,
                                    vertical: 12,
                                  ),
                                  decoration: BoxDecoration(
                                    color: const Color(0xD90B1426),
                                    borderRadius: BorderRadius.circular(18),
                                    border: Border.all(
                                      color: AppColors.skyAccent.withValues(
                                        alpha: 0.25,
                                      ),
                                    ),
                                  ),
                                  child: Text(
                                    t(
                                      'Kori sedang mengetik…',
                                      'Kori is typing…',
                                    ),
                                    style: const TextStyle(
                                      fontSize: 13,
                                      fontStyle: FontStyle.italic,
                                      color: AppColors.skyAccent,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          );
                        }
                        final msg = _messages[idx];
                        return Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: Row(
                            mainAxisAlignment: msg.isUser
                                ? MainAxisAlignment.end
                                : MainAxisAlignment.start,
                            crossAxisAlignment: CrossAxisAlignment.end,
                            children: [
                              if (!msg.isUser) ...[
                                KoriPenguinMascot(
                                  moodStep: 6,
                                  size: 32,
                                  seedKey: msg.id,
                                ),
                                const SizedBox(width: 8),
                              ],
                              Flexible(
                                child: Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 14,
                                    vertical: 12,
                                  ),
                                  constraints: BoxConstraints(
                                    maxWidth:
                                        MediaQuery.sizeOf(context).width * 0.76,
                                  ),
                                  decoration: BoxDecoration(
                                    color: msg.isUser
                                        ? AppColors.royalCobalt
                                        : const Color(0xD90B1426),
                                    borderRadius: BorderRadius.circular(18),
                                    border: msg.isUser
                                        ? null
                                        : Border.all(
                                            color: Colors.white.withValues(
                                              alpha: 0.14,
                                            ),
                                          ),
                                  ),
                                  child: ChatMarkdownText(
                                    content: msg.content,
                                    isUser: msg.isUser,
                                    baseStyle: TextStyle(
                                      fontSize: 13.5,
                                      height: 1.48,
                                      color: msg.isUser
                                          ? Colors.white
                                          : AppColors.inkPrimary,
                                    ),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        );
                      },
                    ),
            ),
            SafeArea(
              top: false,
              child: Container(
                padding: const EdgeInsets.fromLTRB(12, 8, 12, 12),
                decoration: BoxDecoration(
                  color: const Color(0xE60B1426),
                  border: Border(
                    top: BorderSide(
                      color: Colors.white.withValues(alpha: 0.12),
                    ),
                  ),
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _inputCtrl,
                        maxLines: 3,
                        minLines: 1,
                        textInputAction: TextInputAction.send,
                        onSubmitted: (_) => _sendMessage(),
                        decoration: InputDecoration(
                          hintText: t(
                            'Tanya Kori apa saja…',
                            'Ask Kori anything…',
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton.filled(
                      onPressed: _sending ? null : _sendMessage,
                      icon: _sending
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : const Icon(Icons.send_rounded),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<String> _starterPrompts(String Function(String id, String en) t) {
    switch (_mode) {
      case 'SKILL_GAP':
        return [
          t(
            'Skill apa yang paling mendesak saya kuasai sekarang?',
            'Which skill gap should I close first?',
          ),
          t(
            'Evaluasi kesiapan saya terhadap target karier saat ini.',
            'Evaluate my readiness for my target career.',
          ),
        ];
      case 'LEARNING_PLAN':
        return [
          t(
            'Susunkan jadwal belajar 2 minggu ke depan untuk IDP saya.',
            'Create a 2-week study plan for my IDP.',
          ),
          t(
            'Aktivitas apa yang paling efektif menutup gap kompetensi?',
            'Which learning activities close my gaps fastest?',
          ),
        ];
      case 'CV_PORTFOLIO_FEEDBACK':
        return [
          t(
            'Tinjau portofolio dan proyek yang sudah saya unggah.',
            'Review my uploaded portfolio projects and artifacts.',
          ),
          t(
            'Saran proyek nyata untuk memperkuat Skill Passport saya.',
            'Suggest high-impact projects for my Skill Passport.',
          ),
        ];
      case 'INTERVIEW_SIMULATION':
        return [
          t(
            'Mulai simulasi wawancara posisi target saya dengan metode STAR.',
            'Start a STAR interview drill for my target role.',
          ),
          t(
            'Berikan 1 pertanyaan wawancara teknis dan cara menjawabnya.',
            'Ask me one technical interview question and coach me.',
          ),
        ];
      default:
        return [
          t(
            'Rangkum hasil RIASEC dan rekomendasi karier terbaik untuk saya.',
            'Summarize my RIASEC results and top career fits.',
          ),
          t(
            'Langkah apa yang harus saya prioritaskan minggu ini?',
            'What next step should I prioritize this week?',
          ),
        ];
    }
  }
}
